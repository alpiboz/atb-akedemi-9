import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral HMAC key if SESSION_SECRET isn't provided (keeps signing strictly in memory)
const TOKEN_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.resolve(DATA_DIR, 'atb-store.json');

interface StoredUser {
  id: string;
  username: string;
  displayName: string;
  schoolType: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
  progress: unknown | null;
}

interface StoredCustomQuestion {
  id: string;
  subjectId: string;
  subjectName: string;
  unitId: string;
  unitName: string;
  topicId: string;
  topicName: string;
  outcomeCode: string;
  difficulty: 'Kolay' | 'Orta' | 'Zor';
  type: string;
  stem: string;
  options?: string[];
  correctAnswer: string;
  detailedSolution: string;
  misconceptionFeedback: string;
  source: string;
  updatedAt: string;
  verificationStatus: 'Doğrulandı' | 'Kısmen Doğrulandı' | 'İncelemede';
}

interface StoredAnnouncement {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
}

interface StoreState {
  adminClaim: {
    email: string;
    salt: string;
    passwordHash: string;
    claimedAt: string;
  } | null;
  users: StoredUser[];
  customQuestions: StoredCustomQuestion[];
  deletedQuestionIds: string[];
  announcements: StoredAnnouncement[];
  settings: {
    academicYear: string;
    maintenanceBanner: string;
  };
}

const DEFAULT_STORE: StoreState = {
  adminClaim: null,
  users: [],
  customQuestions: [],
  deletedQuestionIds: [],
  announcements: [
    {
      id: 'ann-2026-tymm',
      title: '2026–2027 Türkiye Yüzyılı Maarif Modeli Güncel',
      body: 'Tüm 9. sınıf zorunlu ve seçmeli ders içerikleri güncel MEB TTKB ders çizelgesi ve öğrenme çıktılarıyla eşleştirildi.',
      updatedAt: '2026-12-06',
    },
  ],
  settings: {
    academicYear: '2026–2027',
    maintenanceBanner: '',
  },
};

function loadStore(): StoreState {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return structuredClone(DEFAULT_STORE);
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreState>;
    return {
      adminClaim: parsed.adminClaim ?? null,
      users: Array.isArray(parsed.users) ? parsed.users : [],
      customQuestions: Array.isArray(parsed.customQuestions) ? parsed.customQuestions : [],
      deletedQuestionIds: Array.isArray(parsed.deletedQuestionIds) ? parsed.deletedQuestionIds : [],
      announcements: Array.isArray(parsed.announcements) ? parsed.announcements : DEFAULT_STORE.announcements,
      settings: {
        academicYear: parsed.settings?.academicYear || '2026–2027',
        maintenanceBanner: parsed.settings?.maintenanceBanner || '',
      },
    };
  } catch {
    return structuredClone(DEFAULT_STORE);
  }
}

function saveStore(state: StoreState): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), { mode: 0o600 });
  fs.renameSync(tmpPath, STORE_PATH);
}

let store: StoreState = loadStore();

function hashPassword(password: string, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, passwordHash: derived };
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = crypto.createHash('sha256').update(a).digest();
  const bufB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(bufA, bufB);
}

interface TokenPayload {
  sub: string;
  role: 'student' | 'admin';
  name: string;
  exp: number;
}

function signToken(payload: Omit<TokenPayload, 'exp'>, ttlSec = 60 * 60 * 12): string {
  const full: TokenPayload = { ...payload, exp: Math.floor(Date.now() / 1000) + ttlSec };
  const encoded = Buffer.from(JSON.stringify(full)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  if (!timingSafeStringEqual(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (typeof parsed.exp !== 'number' || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function extractBearer(req: Request): TokenPayload | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  if (!token) return null;
  return verifyToken(token);
}

// Simple fixed-window in-memory rate limiter
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function rateLimit(keyPrefix: string, maxReq: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${keyPrefix}:${ip}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (bucket.count >= maxReq) {
      return res.status(429).json({ error: 'Çok fazla istek gönderildi. Lütfen kısa bir süre sonra tekrar deneyin.' });
    }
    bucket.count++;
    return next();
  };
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const session = extractBearer(req);
  if (!session || session.role !== 'admin') {
    return res.status(401).json({ error: 'Bu işlem için yetkili yönetici oturumu gereklidir.' });
  }
  (req as Request & { session: TokenPayload }).session = session;
  return next();
}

function requireStudent(req: Request, res: Response, next: NextFunction) {
  const session = extractBearer(req);
  if (!session || session.role !== 'student') {
    return res.status(401).json({ error: 'Öğrenci oturumu bulunamadı veya süresi doldu.' });
  }
  (req as Request & { session: TokenPayload }).session = session;
  return next();
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function hasEnvAdmin(): boolean {
  return Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
}

const TUTOR_MODES = new Set(['explain', 'solve', 'hint', 'example', 'misconception']);

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '512kb' }));

  // Basic security headers (compatible with AI Studio iframe preview — never sets X-Frame-Options)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Public health & public content deltas
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      app: 'ATB AKADEMİ 9',
      signature: 'MADE BY ATB',
      aiConfigured: Boolean(getGeminiClient()),
      academicYear: store.settings.academicYear,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/content/overrides', (_req, res) => {
    res.json({
      customQuestions: store.customQuestions,
      deletedQuestionIds: store.deletedQuestionIds,
      announcements: store.announcements,
      settings: store.settings,
    });
  });

  // ===== AI TUTOR (SERVER-SIDE GEMINI API) =====
  app.get('/api/ai/status', (_req, res) => {
    const configured = Boolean(getGeminiClient());
    res.json({
      configured,
      model: 'gemini-4-hydrogen',
      message: configured
        ? 'Yapay zekâ öğretmeni sunucu bağlantısı etkin.'
        : 'Sunucuda GEMINI_API_KEY tanımlı değil. Anahtar ortam değişkeni olarak eklendiğinde yapay zekâ öğretmeni otomatik etkinleşir.',
    });
  });

  app.post('/api/ai/tutor', rateLimit('ai', 20, 60_000), async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({
        configured: false,
        error:
          'Yapay zekâ öğretmeni şu anda etkin değil çünkü sunucu tarafında GEMINI_API_KEY tanımlanmamış. Sahte yanıt üretilmemektedir; anahtar eklendiğinde otomatik çalışır.',
      });
    }

    const body = req.body as {
      message?: unknown;
      mode?: unknown;
      subjectName?: unknown;
      unitName?: unknown;
      topicName?: unknown;
      outcomeCode?: unknown;
      outcomeText?: unknown;
      history?: unknown;
    };

    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 1500) : '';
    if (!message) {
      return res.status(400).json({ error: 'Lütfen öğretmene sormak istediğiniz soruyu yazın.' });
    }

    const mode = typeof body.mode === 'string' && TUTOR_MODES.has(body.mode) ? body.mode : 'explain';
    const subjectName = typeof body.subjectName === 'string' ? body.subjectName.slice(0, 80) : 'Genel 9. Sınıf';
    const unitName = typeof body.unitName === 'string' ? body.unitName.slice(0, 120) : '';
    const topicName = typeof body.topicName === 'string' ? body.topicName.slice(0, 140) : '';
    const outcomeCode = typeof body.outcomeCode === 'string' ? body.outcomeCode.slice(0, 32) : '';
    const outcomeText = typeof body.outcomeText === 'string' ? body.outcomeText.slice(0, 300) : '';

    const modeInstruction: Record<string, string> = {
      explain: 'Konuyu 9. sınıf düzeyinde sade, yapılandırılmış, kısa paragraflar ve günlük yaşam örneğiyle anlat.',
      solve: 'Soruyu numaralandırılmış net adımlarla çöz, her adımda hangi kuralı neden kullandığını açıkla.',
      hint: 'Doğrudan final cevabı VERME! Öğrenciyi düşündürecek 2-3 kademeli Sokratik ipucu ve küçük bir yönlendirici soru sor.',
      example: 'Aynı kazanımı pekiştiren 2 farklı günlük yaşam örneği ve 1 mini kontrol sorusu sun.',
      misconception: 'Öğrencinin mesajındaki olası kavram yanılgılarını nazikçe tespit et, doğru bilimsel açıklamayla karşılaştır.',
    };

    const systemInstruction = [
      'Sen ATB AKADEMİ 9 platformunun Türkiye Yüzyılı Maarif Modeli (2026–2027) 9. sınıf yapay zekâ öğretmenisin.',
      'Öğrencinin yaşına (14-15 yaş) uygun, saygılı, teşvik edici, bilimsel olarak doğru ve akıcı Türkçe kullan.',
      'Aktif müfredat bağlamının dışına gereksiz yere çıkma; lise 9. sınıf seviyesini aşan akademik karmaşıklıktan kaçın.',
      `Aktif Ders: ${subjectName}`,
      unitName ? `Aktif Ünite/Tema: ${unitName}` : '',
      topicName ? `Aktif Konu: ${topicName}` : '',
      outcomeCode ? `Öğrenme Çıktısı (${outcomeCode}): ${outcomeText}` : '',
      `Öğretim Modu: ${modeInstruction[mode]}`,
      'Yanıtlarını okunabilir, düzenli ve yaklaşık 120-280 kelime aralığında tut (adım adım çözümlerde gerektiğinde biraz uzayabilir).',
      'Kişisel veri isteme, güvenlik dışı talepleri nazikçe ders kapsamına yönlendir.',
    ]
      .filter(Boolean)
      .join('\n');

    const safeHistory: string[] = [];
    if (Array.isArray(body.history)) {
      for (const item of body.history.slice(-6)) {
        if (
          item &&
          typeof item === 'object' &&
          'role' in item &&
          'text' in item &&
          typeof item.text === 'string'
        ) {
          const label = item.role === 'user' ? 'Öğrenci' : 'Öğretmen';
          safeHistory.push(`${label}: ${item.text.slice(0, 600)}`);
        }
      }
    }

    const combinedPrompt =
      safeHistory.length > 0
        ? `Önceki konuşma özeti:\n${safeHistory.join('\n')}\n\nÖğrencinin yeni sorusu: ${message}`
        : message;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: combinedPrompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
      const reply = response.text?.trim();
      if (!reply) {
        return res.status(502).json({ error: 'Modelden boş yanıt döndü. Lütfen sorunuzu yeniden gönderin.' });
      }
      return res.json({ configured: true, reply, model: 'gemini-4-hydrogen' });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Bilinmeyen sunucu hatası';
      const status = msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') ? 429 : 502;
      return res.status(status).json({
        configured: true,
        error:
          status === 429
            ? 'API kullanım kotası geçici olarak doldu. Lütfen biraz sonra tekrar deneyin.'
            : 'Yapay zekâ öğretmen yanıtı alınırken sunucu hatası oluştu. Lütfen API anahtarınızı ve bağlantıyı kontrol edin.',
      });
    }
  });

  // ===== OPTIONAL STUDENT ACCOUNTS (MINIMAL DATA, NO UNNECESSARY CHILD PII) =====
  app.post('/api/auth/register', rateLimit('auth', 15, 60_000), (req, res) => {
    const body = req.body as {
      username?: unknown;
      password?: unknown;
      displayName?: unknown;
      schoolType?: unknown;
      progress?: unknown;
    };
    const username =
      typeof body.username === 'string' ? body.username.trim().toLowerCase().slice(0, 40) : '';
    const password = typeof body.password === 'string' ? body.password : '';
    const displayName =
      typeof body.displayName === 'string' ? body.displayName.trim().slice(0, 48) : '';
    const schoolType =
      typeof body.schoolType === 'string' ? body.schoolType.trim().slice(0, 40) : 'Anadolu Lisesi';

    if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
      return res
        .status(400)
        .json({ error: 'Kullanıcı adı 3–40 karakter olmalı ve yalnız küçük harf, rakam, nokta, tire veya alt çizgi içermelidir.' });
    }
    if (password.length < 6 || password.length > 128) {
      return res.status(400).json({ error: 'Parola en az 6 karakter olmalıdır.' });
    }
    if (displayName.length < 2) {
      return res.status(400).json({ error: 'Lütfen görünen ad (rumuz) girin (en az 2 karakter).' });
    }
    if (store.users.some((u) => u.username === username)) {
      return res.status(409).json({ error: 'Bu kullanıcı adı zaten kayıtlı.' });
    }

    const { salt, passwordHash } = hashPassword(password);
    const user: StoredUser = {
      id: `stu-${crypto.randomUUID()}`,
      username,
      displayName,
      schoolType,
      salt,
      passwordHash,
      createdAt: new Date().toISOString(),
      progress: body.progress && typeof body.progress === 'object' ? body.progress : null,
    };
    store.users.push(user);
    saveStore(store);

    const token = signToken({ sub: user.id, role: 'student', name: user.displayName });
    return res.status(201).json({
      token,
      user: { id: user.id, username: user.username, displayName: user.displayName, schoolType: user.schoolType },
      progress: user.progress,
    });
  });

  app.post('/api/auth/login', rateLimit('auth', 20, 60_000), (req, res) => {
    const body = req.body as { username?: unknown; password?: unknown };
    const username = typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    const user = store.users.find((u) => u.username === username);
    if (!user || !verifyPassword(password, user.salt, user.passwordHash)) {
      return res.status(401).json({ error: 'Kullanıcı adı veya parola hatalı.' });
    }

    const token = signToken({ sub: user.id, role: 'student', name: user.displayName });
    return res.json({
      token,
      user: { id: user.id, username: user.username, displayName: user.displayName, schoolType: user.schoolType },
      progress: user.progress,
    });
  });

  app.get('/api/student/progress', requireStudent, (req, res) => {
    const session = (req as Request & { session: TokenPayload }).session;
    const user = store.users.find((u) => u.id === session.sub);
    if (!user) return res.status(404).json({ error: 'Hesap bulunamadı.' });
    return res.json({ progress: user.progress });
  });

  app.put('/api/student/progress', requireStudent, (req, res) => {
    const session = (req as Request & { session: TokenPayload }).session;
    const user = store.users.find((u) => u.id === session.sub);
    if (!user) return res.status(404).json({ error: 'Hesap bulunamadı.' });
    const progress = req.body?.progress;
    if (!progress || typeof progress !== 'object') {
      return res.status(400).json({ error: 'Geçersiz ilerleme verisi.' });
    }
    user.progress = progress;
    saveStore(store);
    return res.json({ saved: true, updatedAt: new Date().toISOString() });
  });

  // ===== ADMIN AUTH & PROTECTED ROUTES (NO HARDCODED CREDENTIALS) =====
  app.get('/api/admin/status', (_req, res) => {
    const configuredViaEnv = hasEnvAdmin();
    const claimed = Boolean(store.adminClaim);
    res.json({
      configuredViaEnv,
      needsBootstrap: !configuredViaEnv && !claimed,
      requiresEmail: Boolean(process.env.ADMIN_EMAIL?.trim()) || (!configuredViaEnv && claimed),
    });
  });

  app.post('/api/admin/bootstrap', rateLimit('admin-auth', 10, 60_000), (req, res) => {
    if (hasEnvAdmin() || store.adminClaim) {
      return res.status(403).json({ error: 'Yönetici hesabı zaten yapılandırılmış.' });
    }
    const body = req.body as { email?: unknown; passcode?: unknown };
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase().slice(0, 120) : '';
    const passcode = typeof body.passcode === 'string' ? body.passcode : '';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Geçerli bir yönetici e-posta adresi girin.' });
    }
    if (passcode.length < 8 || passcode.length > 128) {
      return res.status(400).json({ error: 'Yönetici parolası en az 8 karakter olmalıdır.' });
    }

    const { salt, passwordHash } = hashPassword(passcode);
    store.adminClaim = {
      email,
      salt,
      passwordHash,
      claimedAt: new Date().toISOString(),
    };
    saveStore(store);

    const token = signToken({ sub: email, role: 'admin', name: email });
    return res.status(201).json({ token, adminEmail: email });
  });

  app.post('/api/admin/login', rateLimit('admin-auth', 15, 60_000), (req, res) => {
    const body = req.body as { email?: unknown; passcode?: unknown };
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const passcode = typeof body.passcode === 'string' ? body.passcode : '';

    const envPass = process.env.ADMIN_PASSCODE?.trim();
    const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();

    if (envPass) {
      const emailOk = !envEmail || timingSafeStringEqual(email, envEmail);
      const passOk = timingSafeStringEqual(passcode, envPass);
      if (!emailOk || !passOk) {
        return res.status(401).json({ error: 'Yönetici kimlik bilgileri doğrulanamadı.' });
      }
      const id = envEmail || email || 'admin';
      const token = signToken({ sub: id, role: 'admin', name: id });
      return res.json({ token, adminEmail: id });
    }

    if (!store.adminClaim) {
      return res.status(409).json({ error: 'Henüz yönetici hesabı oluşturulmadı. İlk kurulumu tamamlayın.' });
    }

    const emailOk = timingSafeStringEqual(email, store.adminClaim.email);
    const passOk = verifyPassword(passcode, store.adminClaim.salt, store.adminClaim.passwordHash);
    if (!emailOk || !passOk) {
      return res.status(401).json({ error: 'Yönetici e-posta adresi veya parola hatalı.' });
    }

    const token = signToken({ sub: store.adminClaim.email, role: 'admin', name: store.adminClaim.email });
    return res.json({ token, adminEmail: store.adminClaim.email });
  });

  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    res.json({
      studentCount: store.users.length,
      students: store.users.map((u) => {
        const p = u.progress as { xp?: number; completedTopicIds?: string[]; attempts?: unknown[] } | null;
        return {
          id: u.id,
          username: u.username,
          displayName: u.displayName,
          schoolType: u.schoolType,
          createdAt: u.createdAt,
          xp: typeof p?.xp === 'number' ? p.xp : 0,
          completedTopics: Array.isArray(p?.completedTopicIds) ? p.completedTopicIds.length : 0,
          attemptsCount: Array.isArray(p?.attempts) ? p.attempts.length : 0,
        };
      }),
      customQuestions: store.customQuestions,
      deletedQuestionIds: store.deletedQuestionIds,
      announcements: store.announcements,
      settings: store.settings,
      aiConfigured: Boolean(getGeminiClient()),
      envAdminActive: hasEnvAdmin(),
    });
  });

  app.post('/api/admin/questions', requireAdmin, (req, res) => {
    const b = req.body as Partial<StoredCustomQuestion>;
    if (
      typeof b.subjectId !== 'string' ||
      typeof b.topicId !== 'string' ||
      typeof b.stem !== 'string' ||
      typeof b.correctAnswer !== 'string' ||
      typeof b.detailedSolution !== 'string' ||
      b.stem.trim().length < 5
    ) {
      return res.status(400).json({ error: 'Ders, konu, soru metni, doğru cevap ve çözüm alanları zorunludur.' });
    }
    const diff = b.difficulty === 'Kolay' || b.difficulty === 'Orta' || b.difficulty === 'Zor' ? b.difficulty : 'Orta';
    const created: StoredCustomQuestion = {
      id: `custom-${crypto.randomUUID().slice(0, 8)}`,
      subjectId: b.subjectId.slice(0, 60),
      subjectName: (b.subjectName || b.subjectId).slice(0, 80),
      unitId: (b.unitId || 'custom-unit').slice(0, 60),
      unitName: (b.unitName || 'Yönetici Eklentisi').slice(0, 120),
      topicId: b.topicId.slice(0, 80),
      topicName: (b.topicName || b.topicId).slice(0, 140),
      outcomeCode: (b.outcomeCode || 'MEB.9').slice(0, 32),
      difficulty: diff,
      type: typeof b.type === 'string' ? b.type.slice(0, 40) : 'Çoktan Seçmeli',
      stem: b.stem.trim().slice(0, 1200),
      options: Array.isArray(b.options) ? b.options.map((o) => String(o).trim()).filter(Boolean).slice(0, 5) : undefined,
      correctAnswer: b.correctAnswer.trim().slice(0, 400),
      detailedSolution: b.detailedSolution.trim().slice(0, 1200),
      misconceptionFeedback:
        typeof b.misconceptionFeedback === 'string' && b.misconceptionFeedback.trim()
          ? b.misconceptionFeedback.trim().slice(0, 500)
          : 'Sorunun kazanım adımını ve temel kavram tanımını tekrar incele.',
      source: 'Yönetici Paneli — Özgün Soru',
      updatedAt: new Date().toISOString().slice(0, 10),
      verificationStatus: 'Doğrulandı',
    };
    store.customQuestions.unshift(created);
    saveStore(store);
    return res.status(201).json({ question: created });
  });

  app.delete('/api/admin/questions/:id', requireAdmin, (req, res) => {
    const id = String(req.params.id || '').slice(0, 120);
    if (!id) return res.status(400).json({ error: 'Soru ID gerekli.' });
    const prevLen = store.customQuestions.length;
    store.customQuestions = store.customQuestions.filter((q) => q.id !== id);
    if (store.customQuestions.length === prevLen && !store.deletedQuestionIds.includes(id)) {
      store.deletedQuestionIds.push(id);
    }
    saveStore(store);
    return res.json({ deleted: id });
  });

  app.post('/api/admin/announcements', requireAdmin, (req, res) => {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim().slice(0, 140) : '';
    const body = typeof req.body?.body === 'string' ? req.body.body.trim().slice(0, 600) : '';
    if (!title || !body) {
      return res.status(400).json({ error: 'Duyuru başlığı ve metni gereklidir.' });
    }
    const item: StoredAnnouncement = {
      id: `ann-${crypto.randomUUID().slice(0, 8)}`,
      title,
      body,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    store.announcements.unshift(item);
    saveStore(store);
    return res.status(201).json({ announcement: item });
  });

  app.delete('/api/admin/announcements/:id', requireAdmin, (req, res) => {
    const id = String(req.params.id || '');
    store.announcements = store.announcements.filter((a) => a.id !== id);
    saveStore(store);
    return res.json({ deleted: id });
  });

  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const academicYear =
      typeof req.body?.academicYear === 'string' ? req.body.academicYear.trim().slice(0, 24) : store.settings.academicYear;
    const maintenanceBanner =
      typeof req.body?.maintenanceBanner === 'string' ? req.body.maintenanceBanner.trim().slice(0, 200) : '';
    store.settings = { academicYear: academicYear || '2026–2027', maintenanceBanner };
    saveStore(store);
    return res.json({ settings: store.settings });
  });

  app.get('/api/admin/export', requireAdmin, (_req, res) => {
    // Export strictly omits password hashes and salts!
    const backup = {
      exportedAt: new Date().toISOString(),
      platform: 'ATB AKADEMİ 9',
      signature: 'MADE BY ATB',
      customQuestions: store.customQuestions,
      deletedQuestionIds: store.deletedQuestionIds,
      announcements: store.announcements,
      settings: store.settings,
      studentSummaries: store.users.map((u) => ({
        id: u.id,
        username: u.username,
        displayName: u.displayName,
        schoolType: u.schoolType,
        createdAt: u.createdAt,
      })),
    };
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="ATB-AKADEMI-9-YEDEK.json"');
    return res.send(JSON.stringify(backup, null, 2));
  });

  app.post('/api/admin/restore', requireAdmin, (req, res) => {
    const data = req.body as {
      customQuestions?: unknown;
      deletedQuestionIds?: unknown;
      announcements?: unknown;
      settings?: { academicYear?: unknown; maintenanceBanner?: unknown };
    };
    if (!data || typeof data !== 'object') {
      return res.status(400).json({ error: 'Geçersiz yedek JSON formatı.' });
    }
    if (Array.isArray(data.customQuestions)) {
      store.customQuestions = data.customQuestions.slice(0, 500) as StoredCustomQuestion[];
    }
    if (Array.isArray(data.deletedQuestionIds)) {
      store.deletedQuestionIds = data.deletedQuestionIds.map(String).slice(0, 1000);
    }
    if (Array.isArray(data.announcements)) {
      store.announcements = data.announcements.slice(0, 50) as StoredAnnouncement[];
    }
    if (data.settings && typeof data.settings === 'object') {
      store.settings = {
        academicYear: typeof data.settings.academicYear === 'string' ? data.settings.academicYear.slice(0, 24) : store.settings.academicYear,
        maintenanceBanner: typeof data.settings.maintenanceBanner === 'string' ? data.settings.maintenanceBanner.slice(0, 200) : '',
      };
    }
    saveStore(store);
    return res.json({ restored: true });
  });

  // Unknown API route safeguard
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'İstenen API uç noktası bulunamadı.' });
  });

  if (IS_PROD) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: process.env.DISABLE_HMR !== 'true' },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ATB AKADEMİ 9 server running on http://0.0.0.0:${PORT} (MADE BY ATB)`);
  });
}

startServer().catch((err) => {
  console.error('Server boot error:', err);
  process.exit(1);
});
