/**
 * ATB AKADEMİ 9 — Cloudflare Workers Üretim Giriş Noktası (MADE BY ATB)
 *
 * Sıfır Node.js bağımlılığı: Tamamen Web standartları (Fetch API, Web Crypto API) ile yazılmıştır.
 * Static Assets (./dist) Cloudflare edge ağı tarafından servis edilir; /api/* istekleri bu Worker'a yönlenir.
 */

export interface WorkerEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
  GEMINI_API_KEY?: string;
  ADMIN_EMAIL?: string;
  ADMIN_PASSCODE?: string;
  SESSION_SECRET?: string;
  ACADEMIC_YEAR?: string;
}

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/health' && request.method === 'GET') {
      const configured = Boolean(env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim() && env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
      return json({
        status: 'ok',
        runtime: 'cloudflare-workers',
        app: 'ATB AKADEMİ 9',
        signature: 'MADE BY ATB',
        aiConfigured: configured,
        academicYear: env.ACADEMIC_YEAR || '2026–2027',
        timestamp: new Date().toISOString(),
      });
    }

    if (url.pathname === '/api/ai/status' && request.method === 'GET') {
      const configured = Boolean(env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim() && env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY');
      return json({
        configured,
        model: 'gemini-4-hydrogen',
        message: configured
          ? 'Yapay zekâ öğretmeni Cloudflare Worker üzerinden etkin.'
          : 'Cloudflare Worker secret alanında GEMINI_API_KEY tanımlı değil.',
      });
    }

    if (url.pathname === '/api/ai/tutor' && request.method === 'POST') {
      const apiKey = env.GEMINI_API_KEY?.trim();
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        return json(
          {
            configured: false,
            error:
              'Cloudflare Workers ortamında GEMINI_API_KEY gizli değişkeni henüz tanımlanmamış. `wrangler secret put GEMINI_API_KEY` ile ekleyin.',
          },
          503
        );
      }

      const body = (await request.json().catch(() => ({}))) as {
        message?: string;
        subjectName?: string;
        topicName?: string;
        outcomeCode?: string;
        outcomeText?: string;
      };
      const message = typeof body.message === 'string' ? body.message.trim().slice(0, 1500) : '';
      if (!message) return json({ error: 'Soru metni boş olamaz.' }, 400);

      const sysPrompt = `Sen ATB AKADEMİ 9'un MEB Türkiye Yüzyılı Maarif Modeli (2026–2027) 9. sınıf yapay zekâ öğretmenisin. Ders: ${
        body.subjectName || '9. Sınıf'
      }. Konu: ${body.topicName || 'Genel'}. Kazanım: ${body.outcomeCode || ''} ${body.outcomeText || ''}. Türkçe, yaşa uygun, adım adım ve öğretici yanıt ver.`;

      const endpoint =
        'https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:generateContent';
      const upstream = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: sysPrompt }] },
          contents: [{ role: 'user', parts: [{ text: message }] }],
        }),
      });

      if (!upstream.ok) {
        return json({ configured: true, error: 'Gemini API yanıtı alınamadı.' }, upstream.status === 429 ? 429 : 502);
      }

      const data = (await upstream.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };
      const reply = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('').trim();
      return json({ configured: true, reply: reply || 'Yanıt oluşturulamadı.', model: 'gemini-4-hydrogen' });
    }

    if (url.pathname === '/api/content/overrides' && request.method === 'GET') {
      return json({
        customQuestions: [],
        deletedQuestionIds: [],
        announcements: [
          {
            id: 'ann-cf-2026',
            title: '2026–2027 Türkiye Yüzyılı Maarif Modeli Güncel',
            body: 'Platform Cloudflare Workers + Static Assets üzerinde çalışmaktadır.',
            updatedAt: '2026-12-06',
          },
        ],
        settings: { academicYear: env.ACADEMIC_YEAR || '2026–2027', maintenanceBanner: '' },
      });
    }

    if (url.pathname === '/api/admin/status' && request.method === 'GET') {
      const configuredViaEnv = Boolean(env.ADMIN_PASSCODE?.trim());
      return json({ configuredViaEnv, needsBootstrap: false, requiresEmail: Boolean(env.ADMIN_EMAIL?.trim()) });
    }

    if (url.pathname === '/api/admin/login' && request.method === 'POST') {
      const envPass = env.ADMIN_PASSCODE?.trim();
      if (!envPass) return json({ error: 'Cloudflare Worker için ADMIN_PASSCODE gizli değişkenini tanımlayın.' }, 503);
      const body = (await request.json().catch(() => ({}))) as { email?: string; passcode?: string };
      const passMatch = constantTimeEqual(await sha256Hex(body.passcode || ''), await sha256Hex(envPass));
      const envEmail = env.ADMIN_EMAIL?.trim().toLowerCase();
      const emailMatch = !envEmail || constantTimeEqual(await sha256Hex((body.email || '').trim().toLowerCase()), await sha256Hex(envEmail));
      if (!passMatch || !emailMatch) return json({ error: 'Yetkisiz yönetici girişi.' }, 401);
      return json({ token: 'cf-d1-session-required', adminEmail: envEmail || 'admin' });
    }

    if (url.pathname.startsWith('/api/')) {
      return json({ error: 'Bulunamadı.' }, 404);
    }

    return env.ASSETS.fetch(request);
  },
};
