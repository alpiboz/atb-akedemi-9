import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Database,
  Download,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import type { Difficulty, Question, QuestionType, Subject } from '../types/curriculum';

interface AdminViewProps {
  subjects: Subject[];
  adminToken: string | null;
  adminEmail: string;
  onAdminAuth: (token: string, email: string) => void;
  onAdminLogout: () => void;
  onRefreshOverrides: () => Promise<void>;
}

interface AdminOverviewData {
  studentCount: number;
  students: {
    id: string;
    username: string;
    displayName: string;
    schoolType: string;
    createdAt: string;
    xp: number;
    completedTopics: number;
    attemptsCount: number;
  }[];
  customQuestions: Question[];
  deletedQuestionIds: string[];
  announcements: { id: string; title: string; body: string; updatedAt: string }[];
  settings: { academicYear: string; maintenanceBanner: string };
  aiConfigured: boolean;
  envAdminActive: boolean;
}

const QUESTION_TYPES: QuestionType[] = [
  'Çoktan Seçmeli',
  'Doğru / Yanlış',
  'Boşluk Doldurma',
  'Kısa Cevap',
  'Açık Uçlu',
  'Problem Çözme',
];

export function AdminView({
  subjects,
  adminToken,
  adminEmail,
  onAdminAuth,
  onAdminLogout,
  onRefreshOverrides,
}: AdminViewProps) {
  const [statusLoading, setStatusLoading] = useState(true);
  const [needsBootstrap, setNeedsBootstrap] = useState(false);
  const [configuredViaEnv, setConfiguredViaEnv] = useState(false);
  const [requiresEmail, setRequiresEmail] = useState(true);

  const [emailInput, setEmailInput] = useState('');
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<'overview' | 'questions' | 'announcements' | 'settings' | 'backup'>('overview');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [feedback, setFeedback] = useState('');
  const [panelError, setPanelError] = useState('');

  // Question form state
  const [qSubjectId, setQSubjectId] = useState(subjects[0]?.id ?? 'matematik');
  const selectedSubject = subjects.find((s) => s.id === qSubjectId) ?? subjects[0];
  const topicOptions = selectedSubject.units.flatMap((u) => u.topics.map((t) => ({ unit: u, topic: t })));
  const [qTopicId, setQTopicId] = useState(topicOptions[0]?.topic.id ?? '');
  const [qDifficulty, setQDifficulty] = useState<Difficulty>('Orta');
  const [qType, setQType] = useState<QuestionType>('Çoktan Seçmeli');
  const [qStem, setQStem] = useState('');
  const [qOptionsRaw, setQOptionsRaw] = useState('');
  const [qAnswer, setQAnswer] = useState('');
  const [qSolution, setQSolution] = useState('');
  const [qMisconception, setQMisconception] = useState('');

  // Announcement form state
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');

  // Settings form state
  const [academicYear, setAcademicYear] = useState('2026–2027');
  const [maintenanceBanner, setMaintenanceBanner] = useState('');

  useEffect(() => {
    const first = selectedSubject.units[0]?.topics[0]?.id ?? '';
    setQTopicId(first);
  }, [selectedSubject]);

  useEffect(() => {
    let active = true;
    setStatusLoading(true);
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((d: { needsBootstrap?: boolean; configuredViaEnv?: boolean; requiresEmail?: boolean }) => {
        if (!active) return;
        setNeedsBootstrap(Boolean(d.needsBootstrap));
        setConfiguredViaEnv(Boolean(d.configuredViaEnv));
        setRequiresEmail(d.requiresEmail !== false);
      })
      .catch(() => {
        if (!active) return;
        setAuthError('Sunucu yönetici durumu okunamadı.');
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, [adminToken]);

  const loadOverview = useCallback(async () => {
    if (!adminToken) return;
    setPanelError('');
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.status === 401) {
        onAdminLogout();
        return;
      }
      const data = (await res.json()) as AdminOverviewData & { error?: string };
      if (!res.ok) {
        setPanelError(data.error || 'Yönetici verileri yüklenemedi.');
        return;
      }
      setOverview(data);
      setAcademicYear(data.settings.academicYear);
      setMaintenanceBanner(data.settings.maintenanceBanner);
    } catch {
      setPanelError('Sunucu bağlantısı kurulamadı.');
    }
  }, [adminToken, onAdminLogout]);

  useEffect(() => {
    if (adminToken) {
      void loadOverview();
    }
  }, [adminToken, loadOverview]);

  const handleLoginOrBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const url = needsBootstrap ? '/api/admin/bootstrap' : '/api/admin/login';
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailInput.trim(),
          passcode: passcodeInput,
        }),
      });
      const data = (await res.json()) as { token?: string; adminEmail?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Kimlik doğrulama başarısız.');
        return;
      }
      setPasscodeInput('');
      setNeedsBootstrap(false);
      onAdminAuth(data.token, data.adminEmail || emailInput.trim() || 'Yönetici');
    } catch {
      setAuthError('Sunucuya bağlanılamadı.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setFeedback('');
    setPanelError('');
    const pair = topicOptions.find((p) => p.topic.id === qTopicId) ?? topicOptions[0];
    const options =
      qType === 'Doğru / Yanlış'
        ? ['Doğru', 'Yanlış']
        : qType === 'Çoktan Seçmeli'
          ? qOptionsRaw
              .split('\n')
              .map((l) => l.trim())
              .filter(Boolean)
          : undefined;

    if (qType === 'Çoktan Seçmeli' && (!options || options.length < 2)) {
      setPanelError('Çoktan seçmeli sorular için her satıra bir seçenek olacak şekilde en az 2 seçenek girin.');
      return;
    }

    try {
      const res = await fetch('/api/admin/questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          subjectId: selectedSubject.id,
          subjectName: selectedSubject.name,
          unitId: pair?.unit.id,
          unitName: pair ? `${pair.unit.order}. ${pair.unit.kindLabel}: ${pair.unit.title}` : undefined,
          topicId: pair?.topic.id,
          topicName: pair?.topic.title,
          outcomeCode: pair?.topic.outcomeCode,
          difficulty: qDifficulty,
          type: qType,
          stem: qStem.trim(),
          options,
          correctAnswer: qAnswer.trim(),
          detailedSolution: qSolution.trim(),
          misconceptionFeedback: qMisconception.trim(),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setPanelError(data.error || 'Soru eklenemedi.');
        return;
      }
      setQStem('');
      setQOptionsRaw('');
      setQAnswer('');
      setQSolution('');
      setQMisconception('');
      setFeedback('Yeni özgün soru havuza eklendi.');
      await Promise.all([loadOverview(), onRefreshOverrides()]);
    } catch {
      setPanelError('Soru kaydedilirken bağlantı hatası oluştu.');
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!adminToken) return;
    setFeedback('');
    setPanelError('');
    try {
      const res = await fetch(`/api/admin/questions/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.ok) {
        setPanelError('Soru silinemedi.');
        return;
      }
      setFeedback(`Soru kaldırıldı (${id}).`);
      await Promise.all([loadOverview(), onRefreshOverrides()]);
    } catch {
      setPanelError('Sunucu hatası.');
    }
  };

  const handleAddAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setFeedback('');
    setPanelError('');
    try {
      const res = await fetch('/api/admin/announcements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ title: annTitle.trim(), body: annBody.trim() }),
      });
      if (!res.ok) {
        setPanelError('Duyuru eklenemedi.');
        return;
      }
      setAnnTitle('');
      setAnnBody('');
      setFeedback('Duyuru yayımlandı.');
      await Promise.all([loadOverview(), onRefreshOverrides()]);
    } catch {
      setPanelError('Sunucu hatası.');
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    if (!adminToken) return;
    await fetch(`/api/admin/announcements/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    await Promise.all([loadOverview(), onRefreshOverrides()]);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setFeedback('');
    setPanelError('');
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ academicYear, maintenanceBanner }),
    });
    if (!res.ok) {
      setPanelError('Ayarlar kaydedilemedi.');
      return;
    }
    setFeedback('Platform ayarları güncellendi.');
    await Promise.all([loadOverview(), onRefreshOverrides()]);
  };

  const handleExportBackup = async () => {
    if (!adminToken) return;
    const res = await fetch('/api/admin/export', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (!res.ok) {
      setPanelError('Yedek dosyası indirilemedi.');
      return;
    }
    const text = await res.text();
    const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ATB-AKADEMI-9-YEDEK-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback('JSON yedeği indirildi (parola özetleri güvenlik gereği dışarıda bırakıldı).');
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !adminToken) return;
    setFeedback('');
    setPanelError('');
    try {
      const content = await file.text();
      const parsed = JSON.parse(content) as unknown;
      const res = await fetch('/api/admin/restore', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(parsed),
      });
      if (!res.ok) {
        setPanelError('Yedek geri yüklenemedi. JSON biçimini kontrol edin.');
        return;
      }
      setFeedback('Yedek başarıyla geri yüklendi.');
      await Promise.all([loadOverview(), onRefreshOverrides()]);
    } catch {
      setPanelError('Seçilen dosya geçerli bir JSON yedeği değil.');
    } finally {
      e.target.value = '';
    }
  };

  if (!adminToken) {
    return (
      <div className="max-w-lg mx-auto py-8">
        <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="h-1.5 w-full bg-[#0B4F8A]" />
          <div className="p-7 sm:p-8 space-y-5">
            <div className="flex items-center gap-2.5 text-[#0B4F8A] dark:text-sky-300">
              <Lock className="w-5 h-5" />
              <span className="font-mono text-xs font-semibold uppercase tracking-wider">
                Sunucu Doğrulamalı Yönetim
              </span>
            </div>

            <div className="space-y-1.5">
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                {needsBootstrap ? 'İlk Kurulum — Yönetici Hesabı Oluştur' : 'Yönetici Girişi'}
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {statusLoading
                  ? 'Sunucu doğrulama durumu kontrol ediliyor...'
                  : needsBootstrap
                    ? 'Ortam değişkeninde ADMIN_PASSCODE tanımlı değil ve henüz yönetici hesabı alınmamış. Tek seferlik ilk yönetici hesabını tanımlayın; parola sunucuda scrypt ile özetlenir.'
                    : configuredViaEnv
                      ? 'Yönetici kimlik bilgileri sunucu ortam değişkenleri (ADMIN_EMAIL / ADMIN_PASSCODE) üzerinden doğrulanır.'
                      : 'Yetkili yönetici e-posta ve parolanızı girin. Oturum anahtarı yalnızca bellek içinde tutulur.'}
              </p>
            </div>

            <form onSubmit={handleLoginOrBootstrap} className="space-y-4">
              {(needsBootstrap || requiresEmail) && (
                <label className="block space-y-1.5 text-xs">
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    Yönetici E-posta Adresi
                  </span>
                  <input
                    type="email"
                    required={needsBootstrap || requiresEmail}
                    autoComplete="username"
                    placeholder="yonetici@kurum.edu.tr"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </label>
              )}

              <label className="block space-y-1.5 text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  {needsBootstrap ? 'Yeni Yönetici Parolası (en az 8 karakter)' : 'Yönetici Parolası'}
                </span>
                <input
                  type="password"
                  required
                  minLength={needsBootstrap ? 8 : 1}
                  autoComplete={needsBootstrap ? 'new-password' : 'current-password'}
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
              </label>

              {authError && (
                <p className="text-xs text-rose-600 dark:text-rose-400">{authError}</p>
              )}

              <button
                type="submit"
                disabled={statusLoading || authBusy}
                className="w-full py-2.5 px-4 rounded-lg bg-[#0B4F8A] hover:bg-[#083B68] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
              >
                {authBusy
                  ? 'Doğrulanıyor...'
                  : needsBootstrap
                    ? 'Yönetici Hesabını Oluştur'
                    : 'Güvenli Giriş Yap'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs font-mono text-[#0B4F8A] dark:text-sky-300">
            ATB AKADEMİ 9 · YÖNETİM PANELİ · {adminEmail}
          </p>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white mt-1">
            İçerik ve Platform Yönetimi
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadOverview()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Yenile</span>
          </button>
          <button
            type="button"
            onClick={onAdminLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-medium hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Oturumu Kapat</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 text-xs font-medium">
        {[
          { id: 'overview' as const, label: 'Genel Bakış & Öğrenciler' },
          { id: 'questions' as const, label: `Soru Bankası (+${overview?.customQuestions.length ?? 0})` },
          { id: 'announcements' as const, label: `Duyurular (${overview?.announcements.length ?? 0})` },
          { id: 'settings' as const, label: 'Ayarlar' },
          { id: 'backup' as const, label: 'Yedekleme & Geri Yükleme' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setFeedback('');
              setPanelError('');
            }}
            className={`px-3.5 py-2 rounded-lg cursor-pointer transition-colors ${
              tab === t.id
                ? 'bg-[#0B4F8A] text-white font-semibold'
                : 'bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="px-4 py-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-900 dark:text-emerald-200">
          {feedback}
        </div>
      )}
      {panelError && (
        <div className="px-4 py-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-900 dark:text-rose-200">
          {panelError}
        </div>
      )}

      {tab === 'overview' && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Kayıtlı Öğrenci', value: String(overview.studentCount) },
              { label: 'Özel Eklenen Soru', value: String(overview.customQuestions.length) },
              { label: 'Aktif Duyuru', value: String(overview.announcements.length) },
              { label: 'AI Öğretmen', value: overview.aiConfigured ? 'Etkin' : 'Anahtar Gerekli' },
            ].map((m) => (
              <div
                key={m.label}
                className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-5"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">{m.label}</div>
                <div className="font-mono text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                  {m.value}
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 font-display font-bold text-slate-900 dark:text-white">
              Kayıtlı Öğrenci Hesapları (Minimal Veri)
            </div>
            {overview.students.length === 0 ? (
              <div className="px-6 py-7 text-xs text-slate-500 dark:text-slate-400">
                Henüz isteğe bağlı hesap oluşturan öğrenci yok. Misafir öğrenciler tarayıcılarında yerel olarak çalışır.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-5 py-3">Rumuz</th>
                      <th className="px-5 py-3">Kullanıcı Adı</th>
                      <th className="px-5 py-3">Okul Türü</th>
                      <th className="px-5 py-3">Konu</th>
                      <th className="px-5 py-3">Test</th>
                      <th className="px-5 py-3">XP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {overview.students.map((s) => (
                      <tr key={s.id}>
                        <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">{s.displayName}</td>
                        <td className="px-5 py-3 font-mono text-slate-600 dark:text-slate-300">@{s.username}</td>
                        <td className="px-5 py-3">{s.schoolType}</td>
                        <td className="px-5 py-3 font-mono tabular-nums">{s.completedTopics}</td>
                        <td className="px-5 py-3 font-mono tabular-nums">{s.attemptsCount}</td>
                        <td className="px-5 py-3 font-mono tabular-nums">{s.xp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'questions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddQuestion}
            className="lg:col-span-6 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4 text-xs"
          >
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-[#0B4F8A]" />
              <span>Yeni Özgün Soru Ekle</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="space-y-1">
                <span>Ders</span>
                <select
                  value={qSubjectId}
                  onChange={(e) => setQSubjectId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span>Konu</span>
                <select
                  value={qTopicId}
                  onChange={(e) => setQTopicId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                >
                  {topicOptions.map((p) => (
                    <option key={p.topic.id} value={p.topic.id}>{p.topic.title}</option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span>Zorluk</span>
                <select
                  value={qDifficulty}
                  onChange={(e) => setQDifficulty(e.target.value as Difficulty)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                >
                  <option value="Kolay">Kolay</option>
                  <option value="Orta">Orta</option>
                  <option value="Zor">Zor</option>
                </select>
              </label>
              <label className="space-y-1">
                <span>Soru Türü</span>
                <select
                  value={qType}
                  onChange={(e) => setQType(e.target.value as QuestionType)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                >
                  {QUESTION_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="block space-y-1">
              <span>Soru Metni</span>
              <textarea
                required
                rows={3}
                value={qStem}
                onChange={(e) => setQStem(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
            </label>
            {qType === 'Çoktan Seçmeli' && (
              <label className="block space-y-1">
                <span>Seçenekler (her satıra bir seçenek, en fazla 5)</span>
                <textarea
                  required
                  rows={4}
                  placeholder={'12\n15\n18\n21\n24'}
                  value={qOptionsRaw}
                  onChange={(e) => setQOptionsRaw(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono"
                />
              </label>
            )}
            <label className="block space-y-1">
              <span>Doğru Cevap (çoktan seçmelide seçeneklerden biriyle birebir aynı)</span>
              <input
                type="text"
                required
                value={qAnswer}
                onChange={(e) => setQAnswer(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
            </label>
            <label className="block space-y-1">
              <span>Ayrıntılı Çözüm</span>
              <textarea
                required
                rows={2}
                value={qSolution}
                onChange={(e) => setQSolution(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
            </label>
            <label className="block space-y-1">
              <span>Kavram Yanılgısı / Hata Geri Bildirimi (isteğe bağlı)</span>
              <input
                type="text"
                value={qMisconception}
                onChange={(e) => setQMisconception(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
            </label>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-lg bg-[#0B4F8A] hover:bg-[#083B68] text-white font-semibold cursor-pointer"
            >
              Soruyu Havuza Kaydet
            </button>
          </form>

          <div className="lg:col-span-6 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 font-display font-bold text-slate-900 dark:text-white">
              Yönetici Tarafından Eklenen Sorular ({overview?.customQuestions.length ?? 0})
            </div>
            {!overview || overview.customQuestions.length === 0 ? (
              <div className="p-6 text-xs text-slate-500 dark:text-slate-400">
                Henüz özel soru eklenmedi. Soldaki formdan eklediğiniz sorular ilgili konu testlerine hemen yansır.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[540px] overflow-y-auto">
                {overview.customQuestions.map((q) => (
                  <div key={q.id} className="p-4 flex items-start justify-between gap-3 text-xs">
                    <div className="space-y-1">
                      <div className="font-mono text-[11px] text-slate-500">
                        {q.subjectName} · {q.topicName} · {q.difficulty} · {q.type}
                      </div>
                      <div className="text-slate-900 dark:text-white font-medium">{q.stem}</div>
                      <div className="text-emerald-700 dark:text-emerald-400">Doğru: {q.correctAnswer}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeleteQuestion(q.id)}
                      aria-label="Soruyu sil"
                      className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'announcements' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
          <form
            onSubmit={handleAddAnnouncement}
            className="lg:col-span-5 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Yeni Duyuru Yayımla
            </h2>
            <label className="block space-y-1">
              <span>Başlık</span>
              <input
                type="text"
                required
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
            </label>
            <label className="block space-y-1">
              <span>Duyuru Metni</span>
              <textarea
                required
                rows={3}
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
              />
            </label>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-lg bg-[#0B4F8A] hover:bg-[#083B68] text-white font-semibold cursor-pointer"
            >
              Duyuruyu Yayımla
            </button>
          </form>

          <div className="lg:col-span-7 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
            {(overview?.announcements ?? []).map((a) => (
              <div key={a.id} className="p-5 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="font-display font-bold text-sm text-slate-900 dark:text-white">{a.title}</div>
                  <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{a.body}</p>
                  <div className="font-mono text-[11px] text-slate-500">{a.updatedAt}</div>
                </div>
                <button
                  type="button"
                  onClick={() => void handleDeleteAnnouncement(a.id)}
                  aria-label="Duyuruyu sil"
                  className="p-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <form
          onSubmit={handleSaveSettings}
          className="max-w-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4 text-xs"
        >
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Platform Ayarları
          </h2>
          <label className="block space-y-1">
            <span>Eğitim Öğretim Yılı</span>
            <input
              type="text"
              value={academicYear}
              onChange={(e) => setAcademicYear(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            />
          </label>
          <label className="block space-y-1">
            <span>Üst Bilgilendirme / Bakım Şeridi (boş bırakılırsa gizlenir)</span>
            <input
              type="text"
              placeholder="Ör. 1. dönem ortak yazılı hazırlık denemeleri eklendi."
              value={maintenanceBanner}
              onChange={(e) => setMaintenanceBanner(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
            />
          </label>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-lg bg-[#0B4F8A] hover:bg-[#083B68] text-white font-semibold cursor-pointer"
          >
            Ayarları Kaydet
          </button>
        </form>
      )}

      {tab === 'backup' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Download className="w-4 h-4 text-[#0B4F8A]" />
              <span>JSON Yedeği İndir</span>
            </h2>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Özel soruları, duyuruları, ayarları ve parola özetleri çıkarılmış öğrenci özetlerini güvenli JSON dosyası olarak dışa aktarır.
            </p>
            <button
              type="button"
              onClick={() => void handleExportBackup()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B4F8A] hover:bg-[#083B68] text-white font-semibold cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Yedeği İndir</span>
            </button>
          </div>

          <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Upload className="w-4 h-4 text-[#0B4F8A]" />
              <span>JSON Yedeğinden Geri Yükle</span>
            </h2>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Daha önce indirilen ATB AKADEMİ 9 JSON yedek dosyasını seçerek soru eklentilerini, duyuruları ve ayarları geri yükleyin.
            </p>
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>JSON Dosyası Seç</span>
              <input type="file" accept="application/json" onChange={(e) => void handleRestoreFile(e)} className="sr-only" />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}

// ===== CLOUDFLARE ARCHITECTURE VIEW =====

export function CloudflareArchitectureView() {
  const [health, setHealth] = useState<{ status: string; aiConfigured: boolean; academicYear: string; timestamp: string } | null>(null);
  const [checking, setChecking] = useState(false);

  const checkHealth = async () => {
    setChecking(true);
    try {
      const res = await fetch('/api/health');
      const data = (await res.json()) as { status: string; aiConfigured: boolean; academicYear: string; timestamp: string };
      setHealth(data);
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Dağıtım ve Güvenlik Mimarisi · ATB AKADEMİ 9 · MADE BY ATB
        </p>
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white mt-1">
          Cloudflare Workers + Static Assets Mimarisi
        </h1>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            icon: Cloud,
            title: 'Neden Workers + Static Assets?',
            body: 'Cloudflare’in güncel önerisine uygun olarak statik React + Vite SPA dosyaları global edge önbelleğinden sunulur; /api/* istekleri sıfır Node.js bağımlılıklı tek bir Worker betiğiyle karşılanır.',
          },
          {
            icon: Database,
            title: 'D1 SQL & Yerel Uyum',
            body: 'Geliştirme sunucusunda atomik JSON veri deposu (.data/atb-store.json) çalışır; Cloudflare ortamında migrations/0001_init.sql şemasıyla D1 ilişkisel veri tabanına doğrudan geçilebilir.',
          },
          {
            icon: ShieldCheck,
            title: 'Güvenlik ve Gizlilik',
            body: 'GEMINI_API_KEY, ADMIN_EMAIL ve ADMIN_PASSCODE yalnız sunucu tarafında tutulur. Parolalar scrypt/PBKDF2 ile özetlenir, oturum anahtarları tarayıcı deposuna kaydedilmez.',
          },
        ].map((card) => (
          <div
            key={card.title}
            className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-2.5"
          >
            <card.icon className="w-5 h-5 text-[#0B4F8A] dark:text-sky-400" />
            <h2 className="font-display font-bold text-slate-900 dark:text-white">{card.title}</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{card.body}</p>
          </div>
        ))}
      </section>

      <section className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Hazır Dağıtım Dosyaları ve Canlı API Kontrolü
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ayrıntılı Türkçe kurulum kılavuzunu Raporlar sayfasından PDF olarak da indirebilirsiniz.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void checkHealth()}
            disabled={checking}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B4F8A] hover:bg-[#083B68] text-white text-xs font-semibold cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
            <span>API Bağlantısını Test Et</span>
          </button>
        </div>

        {health && (
          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
              <CheckCircle2 className="w-4 h-4" />
              Durum: {health.status}
            </span>
            <span>Yıl: {health.academicYear}</span>
            <span>Gemini API: {health.aiConfigured ? 'Tanımlı' : 'Tanımlı değil'}</span>
            <span>Zaman: {new Date(health.timestamp).toLocaleTimeString('tr-TR')}</span>
          </div>
        )}

        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3 font-semibold">Bileşen</th>
                <th className="px-4 py-3 font-semibold">Görev</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <tr>
                <td className="px-4 py-3 font-mono text-[#0B4F8A] dark:text-sky-300">wrangler.jsonc</td>
                <td className="px-4 py-3">SPA fallback (single-page-application) ve /api/* öncelikli Worker yönlendirmesi.</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono text-[#0B4F8A] dark:text-sky-300">src/worker/index.ts</td>
                <td className="px-4 py-3">Node.js bağımlılıksız edge API sunucusu (Web Crypto + Gemini REST API).</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono text-[#0B4F8A] dark:text-sky-300">migrations/0001_init.sql</td>
                <td className="px-4 py-3">Öğrenci hesapları, özel sorular, duyurular ve ayarlar için D1 SQL şeması.</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono text-[#0B4F8A] dark:text-sky-300">docs/CLOUDFLARE-KURULUM.md</td>
                <td className="px-4 py-3">GitHub CI/CD bağlantısı, Wrangler secret tanımları ve özel alan adı rehberi.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
