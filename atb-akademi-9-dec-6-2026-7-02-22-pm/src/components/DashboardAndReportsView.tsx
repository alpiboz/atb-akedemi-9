import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Cloud,
  Download,
  FileSpreadsheet,
  FileText,
  LogOut,
  Printer,
  RotateCcw,
  Target,
  UserCheck,
} from 'lucide-react';
import type {
  MasterTableRow,
  Question,
  StudentProgress,
  Subject,
} from '../types/curriculum';
import {
  computeBadges,
  computeOverallSummary,
  computeSubjectStats,
  computeTopicStats,
  generateWeeklyStudyPlan,
  getTodayIso,
  toCsv,
} from '../utils/analytics';
import { downloadTurkishPdf, type PdfReportPayload } from '../utils/pdfReports';
import { CURRICULUM_CHANGES_REPORT, OFFICIAL_SOURCES, WEEKLY_SCHEDULE_SUMMARY } from '../data/sources';
import type { QuizLaunchPreset } from './TestCenterView';

export interface StudentSessionInfo {
  id: string;
  username: string;
  displayName: string;
  schoolType: string;
}

interface DashboardViewProps {
  subjects: Subject[];
  progress: StudentProgress;
  onUpdateProgress: (updater: (prev: StudentProgress) => StudentProgress) => void;
  onResetProgress: () => void;
  onOpenTopic: (topicId: string) => void;
  onLaunchQuiz: (preset: QuizLaunchPreset) => void;
  onNavigateReports: () => void;
  studentSession: StudentSessionInfo | null;
  studentToken: string | null;
  syncStatus: string;
  onStudentAuth: (token: string, user: StudentSessionInfo, remoteProgress: StudentProgress | null) => void;
  onStudentLogout: () => void;
  onManualSync: () => Promise<void>;
}

const SCHOOL_TYPES: StudentProgress['schoolType'][] = [
  'Anadolu Lisesi',
  'Fen Lisesi',
  'Sosyal Bilimler Lisesi',
  'Anadolu İmam Hatip Lisesi',
  'MTAL',
];

export function DashboardView({
  subjects,
  progress,
  onUpdateProgress,
  onResetProgress,
  onOpenTopic,
  onLaunchQuiz,
  onNavigateReports,
  studentSession,
  studentToken,
  syncStatus,
  onStudentAuth,
  onStudentLogout,
  onManualSync,
}: DashboardViewProps) {
  const summary = useMemo(() => computeOverallSummary(progress, subjects), [progress, subjects]);
  const subjectStats = useMemo(() => computeSubjectStats(progress, subjects), [progress, subjects]);
  const topicStats = useMemo(() => computeTopicStats(progress, subjects), [progress, subjects]);
  const badges = useMemo(() => computeBadges(progress), [progress]);
  const weeklyPlan = useMemo(() => generateWeeklyStudyPlan(progress, subjects), [progress, subjects]);

  const weakTopics = useMemo(
    () => topicStats.filter((t) => t.needsReview).sort((a, b) => a.accuracyPercent - b.accuracyPercent),
    [topicStats]
  );

  const chartSubjectData = useMemo(
    () =>
      subjectStats
        .filter((s) => s.totalTopics > 0)
        .slice(0, 9)
        .map((s) => ({
          name: s.shortCode,
          fullName: s.subjectName,
          Tamamlama: s.completionPercent,
          Doğruluk: s.accuracyPercent,
        })),
    [subjectStats]
  );

  const last7Logs = useMemo(() => {
    const map = new Map(progress.dailyLogs.map((l) => [l.date, l]));
    return [6, 5, 4, 3, 2, 1, 0].map((offset) => {
      const d = new Date();
      d.setDate(d.getDate() - offset);
      const iso = d.toISOString().slice(0, 10);
      const entry = map.get(iso);
      return {
        label: d.toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric' }),
        Soru: entry?.questionsSolved ?? 0,
        Dakika: entry?.minutes ?? 0,
      };
    });
  }, [progress.dailyLogs]);

  // Optional minimal-data student account state (token held strictly in memory by parent)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState(
    progress.studentName === 'Misafir Öğrenci' ? '' : progress.studentName
  );
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const endpoint = authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload =
        authMode === 'register'
          ? {
              username: username.trim(),
              password,
              displayName: displayName.trim() || username.trim(),
              schoolType: progress.schoolType,
              progress,
            }
          : { username: username.trim(), password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        token?: string;
        user?: StudentSessionInfo;
        progress?: StudentProgress | null;
        error?: string;
      };
      if (!res.ok || !data.token || !data.user) {
        setAuthError(data.error || 'Oturum işlemi tamamlanamadı.');
        return;
      }
      setPassword('');
      onStudentAuth(data.token, data.user, data.progress ?? null);
    } catch {
      setAuthError('Sunucuya bağlanılamadı. Misafir olarak yerel çalışmaya devam edebilirsiniz.');
    } finally {
      setAuthBusy(false);
    }
  };

  const dailyQPercent = Math.min(
    100,
    Math.round((summary.todayQuestions / Math.max(1, progress.dailyGoalQuestions)) * 100)
  );
  const dailyMinPercent = Math.min(
    100,
    Math.round((summary.todayMinutes / Math.max(1, progress.dailyGoalMinutes)) * 100)
  );
  const level = Math.floor(progress.xp / 250) + 1;
  const levelProgress = Math.round(((progress.xp % 250) / 250) * 100);

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Öğrenci Gelişim Paneli · {progress.schoolType} · Seviye {level}
          </p>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white mt-1">
            {progress.studentName}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {summary.reviewQueueCount > 0 && (
            <button
              type="button"
              onClick={() =>
                onLaunchQuiz({
                  mode: 'tekrar',
                  title: `Yanlış Soru Tekrarı (${summary.reviewQueueCount} soru)`,
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B4F8A] hover:bg-[#083B68] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Yanlışları Tekrarla ({summary.reviewQueueCount})</span>
            </button>
          )}
          <button
            type="button"
            onClick={onNavigateReports}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>PDF Raporlar (8)</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Konu Tamamlama',
            value: `%${summary.overallProgressPercent}`,
            sub: `${summary.completedTopics} / ${summary.totalTopics} konu · ${summary.completedUnits} ünite`,
          },
          {
            label: 'Çözülen Soru',
            value: String(summary.totalSolved),
            sub: `${summary.totalCorrect} doğru · ${summary.totalWrong} yanlış · ${summary.totalBlank} boş`,
          },
          {
            label: 'Genel Doğruluk',
            value: summary.totalSolved > 0 ? `%${summary.accuracyPercent}` : '—',
            sub: `${progress.attempts.length} tamamlanan test`,
          },
          {
            label: 'Eğitim Puanı (XP)',
            value: `${progress.xp} XP`,
            sub: `Seviye ${level} · sonraki seviyeye %${levelProgress}`,
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-5"
          >
            <div className="text-xs text-slate-500 dark:text-slate-400">{kpi.label}</div>
            <div className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1.5 tabular-nums">
              {kpi.value}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
              {kpi.sub}
            </div>
          </div>
        ))}
      </section>

      {/* Today's Goals */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Target className="w-4 h-4 text-[#0B4F8A] dark:text-sky-400" />
              <span>Günlük Çalışma Hedefleri</span>
            </h2>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {getTodayIso()}
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1.5 tabular-nums">
                <span className="text-slate-600 dark:text-slate-300">Soru hedefi</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">
                  {summary.todayQuestions} / {progress.dailyGoalQuestions} soru (%{dailyQPercent})
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-[#0B4F8A] dark:bg-sky-400 transition-all"
                  style={{ width: `${dailyQPercent}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5 tabular-nums">
                <span className="text-slate-600 dark:text-slate-300">Çalışma süresi hedefi</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-white">
                  {summary.todayMinutes} / {progress.dailyGoalMinutes} dk (%{dailyMinPercent})
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-600 dark:bg-emerald-400 transition-all"
                  style={{ width: `${dailyMinPercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <label className="space-y-1">
              <span className="text-slate-500 dark:text-slate-400">Öğrenci Adı / Rumuz</span>
              <input
                type="text"
                maxLength={48}
                value={progress.studentName}
                onChange={(e) =>
                  onUpdateProgress((p) => ({
                    ...p,
                    studentName: e.target.value,
                    updatedAt: new Date().toISOString(),
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-500 dark:text-slate-400">Okul Türü</span>
              <select
                value={progress.schoolType}
                onChange={(e) =>
                  onUpdateProgress((p) => ({
                    ...p,
                    schoolType: e.target.value as StudentProgress['schoolType'],
                    updatedAt: new Date().toISOString(),
                  }))
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                {SCHOOL_TYPES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-slate-500 dark:text-slate-400">Günlük Soru / Dk</span>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="number"
                  min={5}
                  max={200}
                  aria-label="Günlük soru hedefi"
                  value={progress.dailyGoalQuestions}
                  onChange={(e) =>
                    onUpdateProgress((p) => ({
                      ...p,
                      dailyGoalQuestions: Math.max(5, Math.min(200, Number(e.target.value) || 20)),
                    }))
                  }
                  className="w-full px-2 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono text-slate-900 dark:text-white"
                />
                <input
                  type="number"
                  min={10}
                  max={360}
                  aria-label="Günlük dakika hedefi"
                  value={progress.dailyGoalMinutes}
                  onChange={(e) =>
                    onUpdateProgress((p) => ({
                      ...p,
                      dailyGoalMinutes: Math.max(10, Math.min(360, Number(e.target.value) || 45)),
                    }))
                  }
                  className="w-full px-2 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono text-slate-900 dark:text-white"
                />
              </div>
            </label>
          </div>
        </div>

        {/* Optional Minimal-Data Student Account Card */}
        <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Cloud className="w-4 h-4 text-[#0B4F8A] dark:text-sky-400" />
              <span>İsteğe Bağlı Öğrenci Hesabı</span>
            </h2>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              {studentSession ? 'Oturum açık' : 'Üyelik zorunlu değil'}
            </span>
          </div>

          {studentSession && studentToken ? (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                  <span>{studentSession.displayName}</span>
                  <span className="font-mono text-xs text-slate-500">@{studentSession.username}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  İlerlemen yalnızca bu oturumda sunucuyla güvenli biçimde eşitlenir. Oturum anahtarı tarayıcı deposuna kaydedilmez.
                </p>
                {syncStatus && (
                  <p className="text-xs font-mono text-[#0B4F8A] dark:text-sky-300 pt-1">
                    {syncStatus}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void onManualSync()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B4F8A] hover:bg-[#083B68] text-white text-xs font-semibold cursor-pointer"
                >
                  <Cloud className="w-3.5 h-3.5" />
                  <span>Şimdi Eşitle</span>
                </button>
                <button
                  type="button"
                  onClick={onStudentLogout}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Çıkış Yap</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Misafir modunda ilerlemen tarayıcında otomatik saklanır. Farklı cihazlardan erişmek istersen yalnızca kullanıcı adı ve rumuz ile minimal hesap oluşturabilirsin (e-posta, telefon veya kimlik numarası istenmez).
              </p>
              <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setAuthError('');
                  }}
                  className={`px-3 py-1 rounded-md font-medium cursor-pointer ${
                    authMode === 'register'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Hesap Oluştur
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                  }}
                  className={`px-3 py-1 rounded-md font-medium cursor-pointer ${
                    authMode === 'login'
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Giriş Yap
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <input
                  type="text"
                  required
                  placeholder="Kullanıcı adı (ör. ahmet.9a)"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Parola (en az 6 karakter)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                />
                {authMode === 'register' && (
                  <input
                    type="text"
                    required
                    placeholder="Görünen ad / rumuz"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                )}
              </div>

              {authError && (
                <p className="text-xs text-rose-600 dark:text-rose-400">{authError}</p>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#0B4F8A] hover:bg-[#083B68] disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
              >
                {authBusy
                  ? 'İşleniyor...'
                  : authMode === 'register'
                    ? 'Hesap Oluştur ve Eşitle'
                    : 'Giriş Yap'}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Ders Bazlı Tamamlama ve Doğruluk (%)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Temel zorunlu derslerdeki konu bitirme ve test başarı oranı
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartSubjectData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="Tamamlama" fill="#0B4F8A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Doğruluk" fill="#0F766E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Son 7 Günlük Çalışma Grafiği
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Toplam {summary.weeklyQuestions} soru · {summary.weeklyMinutes} dakika
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last7Logs} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="Soru" fill="#0B4F8A" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Dakika" fill="#64748B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Weak Topics Detection */}
      <section className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Eksik Öğrenme ve Tekrar Önerileri
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              En az 2 soru çözülen ve doğruluğu %70 altında kalan konular otomatik listelenir.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            {weakTopics.length} öncelikli konu
          </span>
        </div>

        {weakTopics.length === 0 ? (
          <div className="px-6 py-8 text-sm text-slate-600 dark:text-slate-400">
            Şu an kritik eşik (%70) altında kalan bir konu görünmüyor. Yeni konu testleri çözdükçe eksik kazanımlar burada otomatik olarak belirir.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {weakTopics.map((wt) => (
              <div
                key={wt.topicId}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="font-display font-semibold text-slate-900 dark:text-white">
                    {wt.topicName}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {wt.subjectName} · {wt.unitName} · {wt.correct}/{wt.solved} doğru (%{wt.accuracyPercent})
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenTopic(wt.topicId)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Konuyu Aç</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onLaunchQuiz({
                        mode: 'konu',
                        subjectId: wt.subjectId,
                        topicId: wt.topicId,
                        title: `${wt.topicName} — Pekiştirme Testi`,
                      })
                    }
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0B4F8A] hover:bg-[#083B68] text-white text-xs font-semibold cursor-pointer"
                  >
                    <ClipboardCheck className="w-3.5 h-3.5" />
                    <span>Test Çöz</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 7-Day Personalized Weekly Study Plan */}
      <section className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#0B4F8A] dark:text-sky-400" />
            <span>Kişiselleştirilmiş 7 Günlük Çalışma Planı</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Eksik konuların ve sıradaki zorunlu kazanımlarına göre dinamik olarak güncellenir.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-5 py-3 font-semibold">Gün</th>
                <th className="px-5 py-3 font-semibold">Ders</th>
                <th className="px-5 py-3 font-semibold">Odak Konu</th>
                <th className="px-5 py-3 font-semibold">Hedef</th>
                <th className="px-5 py-3 font-semibold">Öneri Nedeni</th>
                <th className="px-5 py-3 font-semibold text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {weeklyPlan.map((d) => (
                <tr key={d.day} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                    {d.day}
                  </td>
                  <td className="px-5 py-3.5 text-slate-700 dark:text-slate-200 whitespace-nowrap">
                    {d.focusSubject}
                  </td>
                  <td className="px-5 py-3.5 text-slate-900 dark:text-white">{d.focusTopic}</td>
                  <td className="px-5 py-3.5 font-mono text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                    {d.durationMin} dk · {d.questionTarget} soru
                  </td>
                  <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">{d.reason}</td>
                  <td className="px-5 py-3.5 text-right whitespace-nowrap">
                    {d.topicId ? (
                      <button
                        type="button"
                        onClick={() => onOpenTopic(d.topicId!)}
                        className="text-[#0B4F8A] dark:text-sky-300 font-semibold hover:underline cursor-pointer"
                      >
                        Başla
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          onLaunchQuiz({
                            mode: progress.wrongQuestionIds.length > 0 ? 'tekrar' : 'karma',
                            title: d.focusTopic,
                          })
                        }
                        className="text-[#0B4F8A] dark:text-sky-300 font-semibold hover:underline cursor-pointer"
                      >
                        Teste Git
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Educational Badges */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-[#0B4F8A] dark:text-sky-400" />
            <span>Başarı Rozetleri</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Eğitsel amaçlı ilerleme kilometre taşları
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {badges.map((b) => (
            <div
              key={b.id}
              className={`rounded-xl border p-5 transition-colors ${
                b.unlocked
                  ? 'bg-white dark:bg-[#0F172A] border-emerald-300 dark:border-emerald-800'
                  : 'bg-slate-50/80 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-80'
              }`}
            >
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-mono text-slate-500 dark:text-slate-400">{b.category}</span>
                {b.unlocked ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Kazanıldı
                  </span>
                ) : (
                  <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {b.progressText}
                  </span>
                )}
              </div>
              <div className="font-display font-bold text-slate-900 dark:text-white">{b.title}</div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{b.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Attempts & Reset */}
      <section className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Son Tamamlanan Testler
          </h2>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
            {progress.attempts.length} kayıt
          </span>
        </div>
        {progress.attempts.length === 0 ? (
          <div className="px-6 py-7 text-xs text-slate-500 dark:text-slate-400">
            Henüz tamamlanmış bir test kaydı yok. Test Merkezinden konu, ünite veya genel deneme başlatabilirsin.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {progress.attempts.slice(0, 8).map((a) => (
              <div key={a.id} className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">{a.title}</div>
                  <div className="text-slate-500 dark:text-slate-400 font-mono">
                    {new Date(a.completedAt).toLocaleString('tr-TR')} · {Math.round(a.durationSec / 60)} dk
                  </div>
                </div>
                <div className="font-mono tabular-nums text-slate-700 dark:text-slate-200">
                  {a.correctCount}D / {a.wrongCount}Y / {a.blankCount}B ·{' '}
                  <strong className="text-[#0B4F8A] dark:text-sky-300">%{a.scorePercent}</strong> · +{a.xpEarned} XP
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
        <span>Yerel ilerleme verisi bu tarayıcıda saklanır.</span>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="text-rose-600 dark:text-rose-400 hover:underline font-medium cursor-pointer"
          >
            Yerel İlerlemeyi Sıfırla
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-rose-600 dark:text-rose-400 font-medium">Emin misiniz?</span>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="px-2.5 py-1 rounded bg-rose-600 text-white font-semibold cursor-pointer"
            >
              Evet, Sıfırla
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
            >
              Vazgeç
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ===== REPORTS VIEW (8 Student Reports + 4 Project Documentation PDFs) =====

interface ReportsViewProps {
  subjects: Subject[];
  masterRows: MasterTableRow[];
  questionBank: Question[];
  progress: StudentProgress;
}

export function ReportsView({ subjects, masterRows, questionBank, progress }: ReportsViewProps) {
  const [selectedId, setSelectedId] = useState<string>('genel-basari');
  const [lastDownloaded, setLastDownloaded] = useState<string>('');

  const summary = useMemo(() => computeOverallSummary(progress, subjects), [progress, subjects]);
  const subjectStats = useMemo(() => computeSubjectStats(progress, subjects), [progress, subjects]);
  const topicStats = useMemo(() => computeTopicStats(progress, subjects), [progress, subjects]);
  const questionMap = useMemo(() => new Map(questionBank.map((q) => [q.id, q])), [questionBank]);

  const studentReports = useMemo((): { id: string; num: string; title: string; desc: string; build: () => PdfReportPayload }[] => {
    const today = getTodayIso();
    const meta = `Öğrenci: ${progress.studentName} · ${progress.schoolType} · Tarih: ${today}`;
    const todayLog = progress.dailyLogs.find((l) => l.date === today) ?? {
      date: today,
      minutes: 0,
      questionsSolved: 0,
      correctAnswers: 0,
      topicsCompleted: 0,
    };

    const wrongRecords = progress.attempts.flatMap((a) =>
      a.records
        .filter((r) => r.status === 'wrong')
        .map((r) => ({ attemptTitle: a.title, date: a.completedAt.slice(0, 10), record: r }))
    );

    const weakTopics = topicStats.filter((t) => t.needsReview || (!t.completed && t.wrong > 0));
    const denemeAttempts = progress.attempts.filter((a) => a.mode === 'deneme' || a.mode === 'karma');

    return [
      {
        id: 'gunluk',
        num: '01',
        title: 'Günlük Çalışma Raporu',
        desc: 'Bugünkü çalışma süresi, soru sayısı, doğru oranı ve hedef gerçekleşmesi.',
        build: () => ({
          fileName: `ATB-AKADEMI-9-GUNLUK-RAPOR-${today}.pdf`,
          title: 'Günlük Çalışma Raporu',
          subtitle: '9. sınıf günlük hedef takibi ve anlık performans özeti',
          metaLine: meta,
          sections: [
            {
              heading: 'Bugünkü Özet Metrikler',
              metrics: [
                { label: 'Çalışma Süresi', value: `${todayLog.minutes} dk` },
                { label: 'Çözülen Soru', value: `${todayLog.questionsSolved}` },
                { label: 'Doğru Sayısı', value: `${todayLog.correctAnswers}` },
                { label: 'Bitirilen Konu', value: `${todayLog.topicsCompleted}` },
              ],
              paragraphs: [
                `Günlük soru hedefi ${progress.dailyGoalQuestions} soru, süre hedefi ${progress.dailyGoalMinutes} dakika olarak tanımlanmıştır.`,
                `Bugün hedef soru sayısının %${Math.min(100, Math.round((todayLog.questionsSolved / Math.max(1, progress.dailyGoalQuestions)) * 100))} kadarı tamamlanmıştır.`,
              ],
            },
            {
              heading: 'Bugün Tamamlanan Testler',
              table: {
                headers: ['Test Başlığı', 'Mod', 'Doğru/Yanlış/Boş', 'Başarı', 'XP'],
                colWidths: [0.42, 0.14, 0.22, 0.12, 0.1],
                rows:
                  progress.attempts
                    .filter((a) => a.completedAt.slice(0, 10) === today)
                    .map((a) => [
                      a.title,
                      a.mode.toUpperCase(),
                      `${a.correctCount}D / ${a.wrongCount}Y / ${a.blankCount}B`,
                      `%${a.scorePercent}`,
                      `+${a.xpEarned}`,
                    ]).length > 0
                    ? progress.attempts
                        .filter((a) => a.completedAt.slice(0, 10) === today)
                        .map((a) => [
                          a.title,
                          a.mode.toUpperCase(),
                          `${a.correctCount}D / ${a.wrongCount}Y / ${a.blankCount}B`,
                          `%${a.scorePercent}`,
                          `+${a.xpEarned}`,
                        ])
                    : [['Bugün henüz tamamlanmış test yok', '-', '-', '-', '-']],
              },
            },
          ],
        }),
      },
      {
        id: 'haftalik',
        num: '02',
        title: 'Haftalık Çalışma Raporu',
        desc: 'Son 7 günün süre, soru, konu tamamlama kayıtları ve önümüzdeki hafta planı.',
        build: () => {
          const plan = generateWeeklyStudyPlan(progress, subjects);
          return {
            fileName: `ATB-AKADEMI-9-HAFTALIK-RAPOR-${today}.pdf`,
            title: 'Haftalık Çalışma Raporu',
            subtitle: 'Son 7 günlük çalışma dağılımı ve kişiselleştirilmiş haftalık plan',
            metaLine: meta,
            sections: [
              {
                heading: '7 Günlük Özet',
                metrics: [
                  { label: 'Toplam Süre', value: `${summary.weeklyMinutes} dk` },
                  { label: 'Toplam Soru', value: `${summary.weeklyQuestions}` },
                  { label: 'Tamamlanan Konu', value: `${summary.completedTopics}` },
                  { label: 'Tekrar Kuyruğu', value: `${summary.reviewQueueCount}` },
                ],
              },
              {
                heading: 'Günlük Kayıtlar',
                table: {
                  headers: ['Tarih', 'Süre (dk)', 'Çözülen Soru', 'Doğru', 'Bitirilen Konu'],
                  rows: progress.dailyLogs
                    .slice(-7)
                    .map((l) => [l.date, String(l.minutes), String(l.questionsSolved), String(l.correctAnswers), String(l.topicsCompleted)]),
                },
              },
              {
                heading: 'Önerilen 7 Günlük Çalışma Planı',
                table: {
                  headers: ['Gün', 'Ders', 'Odak Konu', 'Süre/Soru', 'Gerekçe'],
                  colWidths: [0.14, 0.18, 0.28, 0.14, 0.26],
                  rows: plan.map((p) => [p.day, p.focusSubject, p.focusTopic, `${p.durationMin}dk / ${p.questionTarget}s`, p.reason]),
                },
              },
            ],
          };
        },
      },
      {
        id: 'ders-bazli',
        num: '03',
        title: 'Ders Bazlı Başarı Raporu',
        desc: 'Tüm zorunlu ve seçmeli derslerde konu tamamlama ve doğruluk yüzdeleri.',
        build: () => ({
          fileName: `ATB-AKADEMI-9-DERS-BASARI-${today}.pdf`,
          title: 'Ders Bazlı Başarı Raporu',
          subtitle: '9. sınıf zorunlu ve seçmeli ders performans dökümü',
          metaLine: meta,
          sections: [
            {
              heading: 'Ders Performans Tablosu',
              table: {
                headers: ['Ders', 'Konu', 'Tamamlama', 'Çözülen', 'Doğru/Yanlış', 'Doğruluk'],
                colWidths: [0.3, 0.12, 0.14, 0.12, 0.18, 0.14],
                rows: subjectStats.map((s) => [
                  s.subjectName,
                  `${s.completedTopics}/${s.totalTopics}`,
                  `%${s.completionPercent}`,
                  String(s.solved),
                  `${s.correct}D / ${s.wrong}Y`,
                  s.solved > 0 ? `%${s.accuracyPercent}` : '—',
                ]),
              },
            },
          ],
        }),
      },
      {
        id: 'konu-bazli',
        num: '04',
        title: 'Konu Bazlı Başarı Raporu',
        desc: 'Müfredattaki her konunun tamamlama durumu ve doğruluk karnesi.',
        build: () => ({
          fileName: `ATB-AKADEMI-9-KONU-BASARI-${today}.pdf`,
          title: 'Konu Bazlı Başarı Raporu',
          subtitle: 'Tüm 9. sınıf kazanım ve konu başlıklarının ölçme özeti',
          metaLine: meta,
          sections: [
            {
              heading: 'Konu Bazlı Detay Tablo',
              table: {
                headers: ['Ders', 'Konu', 'Durum', 'Doğru/Çözülen', 'Başarı'],
                colWidths: [0.22, 0.38, 0.14, 0.14, 0.12],
                rows: topicStats.map((t) => [
                  t.subjectName,
                  t.topicName,
                  t.completed ? 'Tamamlandı' : 'Devam',
                  `${t.correct}/${t.solved}`,
                  t.solved > 0 ? `%${t.accuracyPercent}` : '—',
                ]),
              },
            },
          ],
        }),
      },
      {
        id: 'yanlis-analiz',
        num: '05',
        title: 'Yanlış Cevap Analizi',
        desc: 'Yanlış yapılan sorular, öğrencinin yanıtı, doğru cevap ve kavram yanılgısı notları.',
        build: () => ({
          fileName: `ATB-AKADEMI-9-YANLIS-ANALIZI-${today}.pdf`,
          title: 'Yanlış Cevap Analizi Raporu',
          subtitle: 'Hatalı çözülen sorular ve kavram yanılgısı düzeltmeleri',
          metaLine: meta,
          sections: [
            {
              heading: 'Yanlış Soru Kuyruğu',
              paragraphs: [
                `Tekrar kuyruğunda aktif ${progress.wrongQuestionIds.length} soru bulunmaktadır. Toplam kayıtlı yanlış yanıt sayısı: ${wrongRecords.length}.`,
              ],
              table: {
                headers: ['Tarih', 'Soru / Konu', 'Verilen Yanıt', 'Doğru Yanıt', 'Düzeltme Notu'],
                colWidths: [0.12, 0.28, 0.15, 0.15, 0.3],
                rows:
                  wrongRecords.length > 0
                    ? wrongRecords.slice(0, 40).map(({ date, record }) => {
                        const q = questionMap.get(record.questionId);
                        return [
                          date,
                          q ? `${q.topicName}: ${q.stem.slice(0, 65)}...` : record.questionId,
                          record.userAnswer || '(Boş)',
                          record.correctAnswer,
                          q?.misconceptionFeedback ?? 'Konu özetini tekrar gözden geçir.',
                        ];
                      })
                    : [['—', 'Kayıtlı yanlış soru bulunmuyor.', '—', '—', 'Test çözdükçe analiz burada oluşur.']],
              },
            },
          ],
        }),
      },
      {
        id: 'eksik-ogrenme',
        num: '06',
        title: 'Eksik Öğrenme Raporu',
        desc: 'Öncelikli tekrar gerektiren konular ve adım adım telafi önerileri.',
        build: () => ({
          fileName: `ATB-AKADEMI-9-EKSIK-OGRENME-${today}.pdf`,
          title: 'Eksik Öğrenme ve Telafi Raporu',
          subtitle: '%70 başarı eşiği altındaki konular ve eylem önerileri',
          metaLine: meta,
          sections: [
            {
              heading: 'Öncelikli Telafi Listesi',
              table: {
                headers: ['Ders', 'Konu', 'Başarı', 'Önerilen Eylem'],
                colWidths: [0.22, 0.34, 0.12, 0.32],
                rows:
                  weakTopics.length > 0
                    ? weakTopics.map((w) => [
                        w.subjectName,
                        w.topicName,
                        w.solved > 0 ? `%${w.accuracyPercent}` : '—',
                        'Konu özetini ve sık yapılan hataları okuyup 10 soruluk pekiştirme testi çöz.',
                      ])
                    : [['—', 'Kritik eksik konu tespit edilmedi.', '—', 'Planlı konu ilerleyişine devam ediniz.']],
              },
            },
          ],
        }),
      },
      {
        id: 'genel-basari',
        num: '07',
        title: 'Genel Başarı Raporu',
        desc: 'Bütünleşik 9. sınıf karnesi: XP, rozetler, ders özeti ve genel eğilim.',
        build: () => ({
          fileName: `ATB-AKADEMI-9-GENEL-BASARI-${today}.pdf`,
          title: 'Genel Başarı Raporu',
          subtitle: 'ATB AKADEMİ 9 bütünleşik öğrenci gelişim karnesi',
          metaLine: meta,
          sections: [
            {
              heading: 'Genel Durum',
              metrics: [
                { label: 'İlerleme', value: `%${summary.overallProgressPercent}` },
                { label: 'Çözülen Soru', value: `${summary.totalSolved}` },
                { label: 'Doğruluk', value: summary.totalSolved > 0 ? `%${summary.accuracyPercent}` : '—' },
                { label: 'Toplam XP', value: `${progress.xp}` },
              ],
            },
            {
              heading: 'Ders Özeti',
              table: {
                headers: ['Ders', 'Tamamlanan Konu', 'Çözülen Soru', 'Doğruluk'],
                rows: subjectStats.map((s) => [
                  s.subjectName,
                  `${s.completedTopics}/${s.totalTopics} (%${s.completionPercent})`,
                  String(s.solved),
                  s.solved > 0 ? `%${s.accuracyPercent}` : '—',
                ]),
              },
            },
            {
              heading: 'Rozet Durumu',
              table: {
                headers: ['Rozet', 'Kategori', 'Durum', 'İlerleme'],
                rows: computeBadges(progress).map((b) => [
                  b.title,
                  b.category,
                  b.unlocked ? 'Kazanıldı' : 'Devam ediyor',
                  b.progressText,
                ]),
              },
            },
          ],
        }),
      },
      {
        id: 'deneme-sonuc',
        num: '08',
        title: 'Deneme Sınavı Sonuç Raporu',
        desc: 'Genel deneme ve karma sınav kayıtlarının net, süre ve başarı dökümü.',
        build: () => ({
          fileName: `ATB-AKADEMI-9-DENEME-RAPORU-${today}.pdf`,
          title: 'Deneme Sınavı Sonuç Raporu',
          subtitle: 'Karma ve genel deneme sınavı değerlendirme kayıtları',
          metaLine: meta,
          sections: [
            {
              heading: 'Sınav Kayıtları',
              table: {
                headers: ['Tarih', 'Sınav Başlığı', 'Süre (dk)', 'D / Y / B', 'Başarı'],
                colWidths: [0.15, 0.41, 0.12, 0.18, 0.14],
                rows:
                  denemeAttempts.length > 0
                    ? denemeAttempts.map((a) => [
                        a.completedAt.slice(0, 10),
                        a.title,
                        String(Math.max(1, Math.round(a.durationSec / 60))),
                        `${a.correctCount} / ${a.wrongCount} / ${a.blankCount}`,
                        `%${a.scorePercent}`,
                      ])
                    : [['—', 'Henüz tamamlanmış genel/karma deneme yok.', '—', '—', '—']],
              },
            },
          ],
        }),
      },
    ];
  }, [progress, subjects, summary, subjectStats, topicStats, questionMap]);

  const projectDocs = useMemo((): { id: string; fileName: string; title: string; desc: string; build: () => PdfReportPayload }[] => {
    const meta = 'ATB AKADEMİ 9 · Resmî Proje Dokümantasyonu · 2026–2027 · MADE BY ATB';
    return [
      {
        id: 'doc-mufredat',
        fileName: 'ATB-AKADEMI-9-MUFREDAT-ARASTIRMA.pdf',
        title: 'Müfredat Araştırma Raporu',
        desc: 'Haftalık ders çizelgesi, Maarif Modeli değişiklikleri ve ana veri tablosu.',
        build: () => ({
          fileName: 'ATB-AKADEMI-9-MUFREDAT-ARASTIRMA.pdf',
          title: '9. Sınıf Müfredat Araştırma Raporu',
          subtitle: '2026–2027 MEB Türkiye Yüzyılı Maarif Modeli karşılaştırması ve ana veri tablosu',
          metaLine: meta,
          sections: [
            {
              heading: 'Haftalık Ders Çizelgesi Özeti (40 Saat)',
              table: {
                headers: ['Okul Türü', 'Zorunlu', 'Rehberlik', 'Seçmeli', 'Toplam', 'Not'],
                colWidths: [0.22, 0.09, 0.1, 0.09, 0.09, 0.41],
                rows: WEEKLY_SCHEDULE_SUMMARY.map((w) => [
                  w.schoolType,
                  String(w.mandatoryHours),
                  String(w.guidanceHours),
                  String(w.electiveHours),
                  String(w.totalHours),
                  w.note,
                ]),
              },
            },
            {
              heading: 'Eski Program vs. Maarif Modeli Değişiklikleri',
              table: {
                headers: ['Ders', 'Önceki Yapı', 'Yeni TYMM Yapısı', 'Temel Değişiklik'],
                colWidths: [0.15, 0.24, 0.28, 0.33],
                rows: CURRICULUM_CHANGES_REPORT.map((c) => [
                  c.subject,
                  c.previousStructure,
                  c.newTymmStructure,
                  c.keyShift,
                ]),
              },
            },
            {
              heading: `9. Sınıf Müfredat Ana Veri Tablosu (${masterRows.length} Konu)`,
              table: {
                headers: ['Ders', 'Ünite / Tema', 'Konu', 'Kod', 'Doğrulama', 'Soru'],
                colWidths: [0.16, 0.24, 0.26, 0.13, 0.13, 0.08],
                rows: masterRows.map((r) => [
                  r.subject,
                  r.unit,
                  r.topic,
                  r.outcomeCode,
                  r.verificationStatus,
                  String(r.questionCount),
                ]),
              },
            },
          ],
        }),
      },
      {
        id: 'doc-kaynaklar',
        fileName: 'ATB-AKADEMI-9-KAYNAKLAR.pdf',
        title: 'Resmî Kaynaklar Dökümü',
        desc: 'MEB, TTKB, EBA, OGM Materyal, MEBİ, ÖDSGM, TÜBİTAK, TÜBA doğrulama listesi.',
        build: () => ({
          fileName: 'ATB-AKADEMI-9-KAYNAKLAR.pdf',
          title: 'Resmî Kaynaklar ve Doğrulama Listesi',
          subtitle: 'Müfredat ve terminoloji doğrulamasında kullanılan birincil kaynaklar',
          metaLine: meta,
          sections: [
            {
              heading: 'Doğrulanan Kurumsal Kaynaklar',
              table: {
                headers: ['Kurum', 'Kaynak Adı', 'Kapsam', 'Adres', 'Durum'],
                colWidths: [0.18, 0.24, 0.26, 0.2, 0.12],
                rows: OFFICIAL_SOURCES.map((s) => [s.institution, s.title, s.scope, s.url, s.status]),
              },
            },
          ],
        }),
      },
      {
        id: 'doc-test',
        fileName: 'ATB-AKADEMI-9-TEST-RAPORU.pdf',
        title: 'Soru Bankası & Kalite Raporu',
        desc: 'Konu başına soru sayısı, soru türü dağılımı ve otomatik doğrulama kriterleri.',
        build: () => {
          const typeCounts: Record<string, number> = {};
          const diffCounts: Record<string, number> = {};
          for (const q of questionBank) {
            typeCounts[q.type] = (typeCounts[q.type] ?? 0) + 1;
            diffCounts[q.difficulty] = (diffCounts[q.difficulty] ?? 0) + 1;
          }
          return {
            fileName: 'ATB-AKADEMI-9-TEST-RAPORU.pdf',
            title: 'Platform Ölçme ve Kalite Raporu',
            subtitle: 'Canlı soru bankası kapsamı ve doğrulama istatistikleri',
            metaLine: meta,
            sections: [
              {
                heading: 'Anlık Havuz Metrikleri',
                metrics: [
                  { label: 'Toplam Ders', value: String(subjects.length) },
                  { label: 'Toplam Konu', value: String(masterRows.length) },
                  { label: 'Toplam Soru', value: String(questionBank.length) },
                  {
                    label: 'Min. Soru/Konu',
                    value: String(Math.min(...masterRows.map((r) => r.questionCount))),
                  },
                ],
              },
              {
                heading: 'Soru Türü Dağılımı (9 Tür)',
                table: {
                  headers: ['Soru Türü', 'Toplam Adet'],
                  rows: Object.entries(typeCounts).map(([k, v]) => [k, String(v)]),
                },
              },
              {
                heading: 'Zorluk Seviyesi Dağılımı',
                table: {
                  headers: ['Zorluk', 'Toplam Adet'],
                  rows: Object.entries(diffCounts).map(([k, v]) => [k, String(v)]),
                },
              },
            ],
          };
        },
      },
      {
        id: 'doc-cloudflare',
        fileName: 'ATB-AKADEMI-9-CLOUDFLARE-KURULUM.pdf',
        title: 'Cloudflare Kurulum Kılavuzu',
        desc: 'Workers + Static Assets, wrangler.jsonc, D1 şeması ve Secrets dağıtım adımları.',
        build: () => ({
          fileName: 'ATB-AKADEMI-9-CLOUDFLARE-KURULUM.pdf',
          title: 'Cloudflare Workers + Static Assets Kurulum Kılavuzu',
          subtitle: 'Üretim dağıtımı, ortam gizli anahtarları ve D1 veri tabanı mimarisi',
          metaLine: meta,
          sections: [
            {
              heading: 'Mimari Karar',
              paragraphs: [
                'ATB AKADEMİ 9, Cloudflare’in güncel önerisi olan Cloudflare Workers + Static Assets (wrangler.jsonc) mimarisiyle hazırlanmıştır. React + Vite SPA dosyaları global edge önbelleğinden sunulur, /api/* yolları ise sıfır Node.js bağımlılıklı Worker betiği (src/worker/index.ts) tarafından çalıştırılır.',
                'GEMINI_API_KEY, ADMIN_EMAIL ve ADMIN_PASSCODE değerleri hiçbir zaman kaynak koda veya istemci paketine gömülmez; Wrangler secret komutu veya Cloudflare Dashboard > Variables and Secrets üzerinden tanımlanır.',
              ],
            },
            {
              heading: 'Adım Adım Dağıtım Komutları',
              table: {
                headers: ['Adım', 'Komut / İşlem', 'Açıklama'],
                colWidths: [0.1, 0.45, 0.45],
                rows: [
                  ['1', 'npm install && npm run build', 'Bağımlılıkları kurar ve dist/ klasörünü derler.'],
                  ['2', 'npx wrangler login', 'Cloudflare hesabıyla güvenli oturum açar.'],
                  ['3', 'npx wrangler d1 create atb-akademi-9', 'İsteğe bağlı D1 SQL veri tabanını oluşturur.'],
                  ['4', 'npx wrangler d1 migrations apply atb-akademi-9', 'migrations/0001_init.sql şemasını uygular.'],
                  ['5', 'npx wrangler secret put GEMINI_API_KEY', 'Gemini API anahtarını sunucu sırrı olarak ekler.'],
                  ['6', 'npx wrangler secret put ADMIN_PASSCODE', 'Yönetici parolasını sunucu sırrı olarak ekler.'],
                  ['7', 'npm run deploy:cf', 'Uygulamayı Workers + Static Assets olarak yayınlar.'],
                ],
              },
            },
          ],
        }),
      },
    ];
  }, [subjects, masterRows, questionBank]);

  const activePreview = useMemo(() => {
    const s = studentReports.find((r) => r.id === selectedId);
    if (s) return s.build();
    const d = projectDocs.find((r) => r.id === selectedId);
    if (d) return d.build();
    return studentReports[0].build();
  }, [selectedId, studentReports, projectDocs]);

  const handleDownload = (payload: PdfReportPayload) => {
    downloadTurkishPdf(payload);
    setLastDownloaded(payload.fileName);
  };

  const handleCsvProgress = () => {
    const csv = toCsv(
      ['Ders', 'Tamamlanan Konu', 'Toplam Konu', 'Tamamlama %', 'Çözülen', 'Doğru', 'Yanlış', 'Doğruluk %'],
      subjectStats.map((s) => [
        s.subjectName,
        s.completedTopics,
        s.totalTopics,
        s.completionPercent,
        s.solved,
        s.correct,
        s.wrong,
        s.accuracyPercent,
      ])
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ATB-AKADEMI-9-BASARI-${getTodayIso()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Türkçe Unicode PDF Raporlama · Her sayfada ATB AKADEMİ 9 & MADE BY ATB imzası
          </p>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white mt-1">
            Raporlar ve Proje Belgeleri
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCsvProgress}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Başarı CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Yazdır</span>
          </button>
        </div>
      </div>

      {lastDownloaded && (
        <div className="px-4 py-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-900 dark:text-emerald-200">
          PDF dosyası oluşturuldu ve indirme başlatıldı: <span className="font-mono font-semibold">{lastDownloaded}</span>
        </div>
      )}

      {/* 8 Student Reports */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Öğrenci Performans Raporları (8 Rapor)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {studentReports.map((r) => {
            const active = selectedId === r.id;
            return (
              <div
                key={r.id}
                className={`rounded-xl border p-5 flex flex-col justify-between gap-4 bg-white dark:bg-[#0F172A] transition-colors ${
                  active
                    ? 'border-[#0B4F8A] dark:border-sky-400 ring-1 ring-[#0B4F8A]/20'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="font-mono text-xs text-[#0B4F8A] dark:text-sky-300 font-semibold">
                    RAPOR {r.num}
                  </div>
                  <h3 className="font-display font-bold text-slate-900 dark:text-white text-sm">
                    {r.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {r.desc}
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setSelectedId(r.id)}
                    className="flex-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Önizle
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload(r.build())}
                    className="inline-flex items-center justify-center gap-1 flex-1 px-2.5 py-1.5 rounded-md bg-[#0B4F8A] hover:bg-[#083B68] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4 Official Project PDFs */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Resmî Proje ve Müfredat Dokümanları (4 PDF)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {projectDocs.map((d) => {
            const active = selectedId === d.id;
            return (
              <div
                key={d.id}
                className={`rounded-xl border p-5 flex flex-col justify-between gap-4 bg-white dark:bg-[#0F172A] ${
                  active
                    ? 'border-[#0B4F8A] dark:border-sky-400 ring-1 ring-[#0B4F8A]/20'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="font-mono text-xs text-[#0B4F8A] dark:text-sky-300 font-semibold">
                    BELGE · PDF
                  </div>
                  <h3 className="font-display font-bold text-slate-900 dark:text-white text-sm">
                    {d.title}
                  </h3>
                  <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate" title={d.fileName}>
                    {d.fileName}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {d.desc}
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setSelectedId(d.id)}
                    className="flex-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Önizle
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload(d.build())}
                    className="inline-flex items-center justify-center gap-1 flex-1 px-2.5 py-1.5 rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Live On-Screen Report Preview */}
      <section className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="h-1.5 w-full bg-[#0B4F8A]" />
        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
            <div>
              <div className="font-mono text-xs text-[#0B4F8A] dark:text-sky-300 font-semibold">
                ATB AKADEMİ 9 · ÖNİZLEME · MADE BY ATB
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {activePreview.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                {activePreview.subtitle}
              </p>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-2">
                {activePreview.metaLine}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleDownload(activePreview)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B4F8A] hover:bg-[#083B68] text-white text-xs font-semibold shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Bu Raporu PDF İndir</span>
            </button>
          </div>

          {activePreview.sections.map((sec, sIdx) => (
            <div key={sIdx} className="space-y-3">
              <h3 className="font-display text-base font-bold text-[#0B4F8A] dark:text-sky-300 border-b border-slate-100 dark:border-slate-800 pb-1.5">
                {sec.heading}
              </h3>
              {sec.metrics && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {sec.metrics.map((m) => (
                    <div
                      key={m.label}
                      className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                    >
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{m.label}</div>
                      <div className="font-mono text-xl font-bold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                        {m.value}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {sec.paragraphs?.map((p, pIdx) => (
                <p key={pIdx} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {p}
                </p>
              ))}
              {sec.table && (
                <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-lg">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900 text-white">
                      <tr>
                        {sec.table.headers.map((h) => (
                          <th key={h} className="px-3.5 py-2.5 font-semibold whitespace-nowrap">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {sec.table.rows.slice(0, 15).map((row, rIdx) => (
                        <tr key={rIdx} className="odd:bg-white even:bg-slate-50/70 dark:odd:bg-[#0F172A] dark:even:bg-slate-900/50">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="px-3.5 py-2.5 text-slate-700 dark:text-slate-200 align-top">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {sec.table.rows.length > 15 && (
                    <div className="px-3.5 py-2 text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
                      Önizlemede ilk 15 satır gösteriliyor. PDF indirildiğinde tüm {sec.table.rows.length} satır çok sayfalı A4 olarak yer alır.
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
