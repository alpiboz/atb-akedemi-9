import React from 'react';
import { ArrowRight, BookOpen, BrainCircuit, CheckCircle2, ClipboardCheck, FileText, ShieldCheck } from 'lucide-react';
import type { ActiveRoute, StudentProgress, Subject } from '../types/curriculum';
import { computeOverallSummary, computeSubjectStats } from '../utils/analytics';

interface HomeViewProps {
  mandatorySubjects: Subject[];
  electiveSubjects: Subject[];
  totalQuestionCount: number;
  questionCountsByTopic: Record<string, number>;
  progress: StudentProgress;
  announcements: { id: string; title: string; body: string; updatedAt: string }[];
  onOpenSubject: (subjectId: string) => void;
  onOpenTopic: (topicId: string) => void;
  onNavigate: (route: ActiveRoute) => void;
}

export function HomeView({
  mandatorySubjects,
  electiveSubjects,
  totalQuestionCount,
  questionCountsByTopic,
  progress,
  announcements,
  onOpenSubject,
  onOpenTopic,
  onNavigate,
}: HomeViewProps) {
  const allSubjects = [...mandatorySubjects, ...electiveSubjects];
  const summary = computeOverallSummary(progress, allSubjects);
  const subjectStats = computeSubjectStats(progress, allSubjects);
  const statsMap = new Map(subjectStats.map((s) => [s.subjectId, s]));

  const countQuestionsForSubject = (s: Subject) =>
    s.units.flatMap((u) => u.topics).reduce((acc, t) => acc + (questionCountsByTopic[t.id] ?? 30), 0);

  return (
    <div className="space-y-14">
      {/* 2-Column Balanced Editorial Hero (items-stretch) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-7 sm:p-10">
          <div className="space-y-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Türkiye Yüzyılı Maarif Modeli · 2026–2027 · MADE BY ATB
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold leading-[1.12] tracking-tight text-slate-900 dark:text-white max-w-xl">
              9. sınıf müfredatını anlayarak öğren, ölç ve ilerle.
            </h1>
            <p className="text-[15px] sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-[60ch]">
              Resmî MEB 9. sınıf ders çizelgesine uyumlu 18 bileşenli konu anlatımları, etkileşimli bilim laboratuvarları, her konu için en az 30 özgün soru, yapay zekâ öğretmeni ve Türkçe PDF raporlama tek platformda. Ücretsiz ve üyelik zorunluluğu olmadan hemen başla.
            </p>
          </div>

          <div className="pt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() =>
                progress.lastVisitedTopicId
                  ? onOpenTopic(progress.lastVisitedTopicId)
                  : onNavigate('courses')
              }
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#0B4F8A] hover:bg-[#083B68] text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>{progress.lastVisitedTopicId ? 'Kaldığın Yerden Devam Et' : 'Derslere Başla'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('curriculum')}
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Müfredat Ana Tablosu</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-200 dark:bg-slate-900 min-h-[260px]">
          <img
            src="/src/assets/images/hero_lyceum_study_1796570639858.jpg"
            alt="ATB Akademi 9 modern çalışma masası, geometri defteri, pergel ve optik prizma"
            referrerPolicy="no-referrer"
            className="w-full h-full lg:h-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/92 via-slate-950/60 to-transparent pt-16 p-6">
            <p className="text-xs font-mono text-sky-200 tracking-wide">
              MEB TTKB 40 SAAT ÇİZELGESİ · DOĞRULANMIŞ İÇERİK
            </p>
            <p className="text-sm text-white mt-1 font-medium">
              32 saat zorunlu ortak ders + 1 saat rehberlik + 7 saat seçmeli havuzu
            </p>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Factual KPI Strip below hero */}
      <section aria-label="Platform özeti" className="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-[#0F172A] divide-y lg:divide-y-0 divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden">
        <div className="p-5 sm:p-6">
          <div className="text-xs text-slate-500 dark:text-slate-400">Ders Kapsamı</div>
          <div className="font-mono text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
            {mandatorySubjects.length} + {electiveSubjects.length}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {mandatorySubjects.length} zorunlu · {electiveSubjects.length} seçmeli
          </div>
        </div>
        <div className="p-5 sm:p-6">
          <div className="text-xs text-slate-500 dark:text-slate-400">Özgün Soru Bankası</div>
          <div className="font-mono text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
            {totalQuestionCount.toLocaleString('tr-TR')}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Her konuda en az 30 soru · 9 tür
          </div>
        </div>
        <div className="p-5 sm:p-6">
          <div className="text-xs text-slate-500 dark:text-slate-400">Tamamlanan Konu</div>
          <div className="font-mono text-2xl font-bold text-[#0B4F8A] dark:text-sky-300 mt-1 tabular-nums">
            {summary.completedTopics} / {summary.totalTopics}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            Genel ilerleme %{summary.overallProgressPercent}
          </div>
        </div>
        <div className="p-5 sm:p-6">
          <div className="text-xs text-slate-500 dark:text-slate-400">Kişisel Başarı</div>
          <div className="font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
            {summary.totalSolved > 0 ? `%${summary.accuracyPercent}` : 'Hazır'}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {summary.totalSolved} çözülen · {progress.xp} XP
          </div>
        </div>
      </section>

      {/* Latest announcement (quiet editorial line) */}
      {announcements.length > 0 && (
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-3.5 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 text-xs">
          <div className="text-slate-700 dark:text-slate-300">
            <strong className="text-slate-900 dark:text-white">{announcements[0].title}:</strong>{' '}
            {announcements[0].body}
          </div>
          <span className="font-mono text-slate-500 shrink-0 tabular-nums">{announcements[0].updatedAt}</span>
        </section>
      )}

      {/* Mandatory Subjects Grid */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Zorunlu Ortak Dersler
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Anadolu Lisesi haftalık 32 saatlik resmî ortak ders çizelgesi (2026–2027)
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('tests')}
            className="text-sm font-medium text-[#0B4F8A] dark:text-sky-300 hover:underline whitespace-nowrap cursor-pointer self-start sm:self-auto"
          >
            Karma test çöz →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {mandatorySubjects.map((subject) => {
            const st = statsMap.get(subject.id);
            const qCount = countQuestionsForSubject(subject);
            const topicCount = subject.units.reduce((a, u) => a + u.topics.length, 0);
            return (
              <button
                key={subject.id}
                type="button"
                onClick={() => onOpenSubject(subject.id)}
                className="group text-left bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 rounded-xl overflow-hidden transition-colors flex flex-col cursor-pointer"
              >
                {/* Thin top horizontal subject stripe (NO thick left border) */}
                <div className="h-1.5 w-full" style={{ backgroundColor: subject.accentHex }} />
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span className="font-mono font-semibold" style={{ color: subject.accentHex }}>
                        {subject.shortCode}
                      </span>
                      <span>
                        {subject.weeklyHours} saat/hafta · {subject.units.length}{' '}
                        {subject.units[0]?.kindLabel.toLowerCase() ?? 'ünite'}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white group-hover:text-[#0B4F8A] dark:group-hover:text-sky-300 transition-colors">
                      {subject.name}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                      {subject.description}
                    </p>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      <span>
                        {topicCount} konu · {qCount} soru
                      </span>
                      <span className="font-mono font-medium text-slate-700 dark:text-slate-200">
                        %{st?.completionPercent ?? 0}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${st?.completionPercent ?? 0}%`,
                          backgroundColor: subject.accentHex,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Separate Elective Subjects Section */}
      <section className="space-y-5">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Seçmeli Dersler
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Zorunlu ortak derslerden ayrı listelenen 7 saatlik seçmeli havuz (Fen Liselerinde Bilişim Teknolojileri 2 saat zorunludur)
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {electiveSubjects.map((subject) => {
            const qCount = countQuestionsForSubject(subject);
            return (
              <button
                key={subject.id}
                type="button"
                onClick={() => onOpenSubject(subject.id)}
                className="text-left bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 rounded-xl p-5 space-y-2 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                    {subject.shortCode}
                  </span>
                  <span>{subject.weeklyHours} saat · {qCount} soru</span>
                </div>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  {subject.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                  {subject.schoolNote || subject.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Core Platform Hubs (concise 1-elevation row) */}
      <section className="space-y-5">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
          <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Öğrenme Araçları
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              icon: BookOpen,
              title: 'Öğrenme Merkezi',
              desc: '18 bileşenli konu anlatımları, görsel şemalar ve etkileşimli bilim laboratuvarları.',
              cta: 'Dersleri Aç',
              route: 'courses' as ActiveRoute,
            },
            {
              icon: ClipboardCheck,
              title: 'Test ve Deneme Merkezi',
              desc: 'Konu, ünite, ders, karma ve süreli deneme sınavları; yanlış soru tekrar kuyruğu.',
              cta: 'Teste Başla',
              route: 'tests' as ActiveRoute,
            },
            {
              icon: BrainCircuit,
              title: 'Yapay Zekâ Öğretmeni',
              desc: 'Sokratik ipucu, adım adım çözüm ve kavram yanılgısı taraması sunan sunucu tabanlı öğretmen.',
              cta: 'Soru Sor',
              route: 'tutor' as ActiveRoute,
            },
            {
              icon: CheckCircle2,
              title: 'Başarı ve Öğrenci Paneli',
              desc: 'Eksik konu tespiti, 7 günlük kişisel çalışma programı, rozetler ve isteğe bağlı hesap eşitleme.',
              cta: 'Paneli Gör',
              route: 'dashboard' as ActiveRoute,
            },
            {
              icon: FileText,
              title: 'PDF Raporlama Merkezi',
              desc: '8 öğrenci başarı raporu ve 4 resmî proje belgesini MADE BY ATB imzalı PDF olarak indir.',
              cta: 'Raporları Aç',
              route: 'reports' as ActiveRoute,
            },
            {
              icon: ShieldCheck,
              title: 'Yönetici Girişi & Bulut',
              desc: 'Sunucu doğrulamalı soru bankası yönetimi, JSON yedekleme ve Cloudflare Workers kurulumu.',
              cta: 'Yönetime Geç',
              route: 'admin' as ActiveRoute,
            },
          ].map((hub) => {
            const Icon = hub.icon;
            return (
              <div
                key={hub.title}
                className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <Icon className="w-5 h-5 text-[#0B4F8A] dark:text-sky-300" aria-hidden="true" />
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {hub.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{hub.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(hub.route)}
                  className="self-start text-xs font-semibold text-[#0B4F8A] dark:text-sky-300 hover:underline cursor-pointer"
                >
                  {hub.cta} →
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
