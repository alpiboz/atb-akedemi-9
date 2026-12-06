import React, { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BrainCircuit,
  CheckCircle2,
  ChevronRight,
  Circle,
  ClipboardCheck,
  Eye,
  EyeOff,
} from 'lucide-react';
import type { Question, StudentProgress, Subject, Topic, Unit } from '../types/curriculum';
import { InteractiveLab } from './InteractiveLabs';

interface CoursesCatalogViewProps {
  mandatorySubjects: Subject[];
  electiveSubjects: Subject[];
  questionCountsByTopic: Record<string, number>;
  progress: StudentProgress;
  onOpenSubject: (id: string) => void;
}

export function CoursesCatalogView({
  mandatorySubjects,
  electiveSubjects,
  questionCountsByTopic,
  progress,
  onOpenSubject,
}: CoursesCatalogViewProps) {
  const [tab, setTab] = useState<'all' | 'zorunlu' | 'secmeli'>('all');
  const completedSet = new Set(progress.completedTopicIds);
  const list =
    tab === 'all'
      ? [...mandatorySubjects, ...electiveSubjects]
      : tab === 'zorunlu'
        ? mandatorySubjects
        : electiveSubjects;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Öğrenme Merkezi · 2026–2027 Resmî MEB Çizelgesi
          </p>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white mt-1">
            Tüm 9. Sınıf Dersleri
          </h1>
        </div>
        <div className="inline-flex p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 self-start">
          {[
            { id: 'all' as const, label: `Tümü (${mandatorySubjects.length + electiveSubjects.length})` },
            { id: 'zorunlu' as const, label: `Zorunlu (${mandatorySubjects.length})` },
            { id: 'secmeli' as const, label: `Seçmeli (${electiveSubjects.length})` },
          ].map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setTab(b.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                tab === b.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {list.map((s) => {
          const topics = s.units.flatMap((u) => u.topics);
          const done = topics.filter((t) => completedSet.has(t.id)).length;
          const pct = topics.length > 0 ? Math.round((done / topics.length) * 100) : 0;
          const qTotal = topics.reduce((a, t) => a + (questionCountsByTopic[t.id] ?? 30), 0);

          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onOpenSubject(s.id)}
              className="group text-left bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 rounded-xl overflow-hidden flex flex-col transition-colors cursor-pointer"
            >
              <div className="h-1.5 w-full" style={{ backgroundColor: s.accentHex }} />
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    <span className="font-mono font-semibold" style={{ color: s.accentHex }}>
                      {s.shortCode} · {s.category === 'zorunlu' ? 'Zorunlu' : 'Seçmeli'}
                    </span>
                    <span>{s.weeklyHours} saat/hafta</span>
                  </div>
                  <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white group-hover:text-[#0B4F8A] dark:group-hover:text-sky-300">
                    {s.name}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{s.description}</p>
                  {s.schoolNote && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">{s.schoolNote}</p>
                  )}
                </div>
                <div className="space-y-1.5 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs tabular-nums">
                  <div className="flex justify-between text-slate-500 dark:text-slate-400">
                    <span>
                      {s.units.length} {s.units[0]?.kindLabel.toLowerCase()} · {topics.length} konu · {qTotal} soru
                    </span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {done}/{topics.length} (%{pct})
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: s.accentHex }} />
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface SubjectViewProps {
  subject: Subject;
  questionCountsByTopic: Record<string, number>;
  progress: StudentProgress;
  onBack: () => void;
  onOpenTopic: (topicId: string) => void;
  onStartQuiz: (params: { mode: 'ders' | 'unite' | 'konu'; subjectId: string; unitId?: string; topicId?: string; title: string }) => void;
}

export function SubjectView({
  subject,
  questionCountsByTopic,
  progress,
  onBack,
  onOpenTopic,
  onStartQuiz,
}: SubjectViewProps) {
  const completedSet = new Set(progress.completedTopicIds);
  const allTopics = subject.units.flatMap((u) => u.topics);
  const completedCount = allTopics.filter((t) => completedSet.has(t.id)).length;
  const totalQ = allTopics.reduce((a, t) => a + (questionCountsByTopic[t.id] ?? 30), 0);

  return (
    <div className="space-y-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Tüm Derslere Dön</span>
      </button>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className={`${subject.heroImage ? 'lg:col-span-8' : 'lg:col-span-12'} p-7 sm:p-8 flex flex-col justify-between gap-6`}>
          <div className="space-y-3">
            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              {subject.shortCode} · {subject.category === 'zorunlu' ? 'Zorunlu Ortak Ders' : 'Seçmeli Ders'} · {subject.weeklyHours} saat/hafta · {subject.verificationStatus}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
              {subject.name}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {subject.description}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Kaynak: {subject.source} · Son güncelleme: {subject.updatedAt}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() =>
                onStartQuiz({
                  mode: 'ders',
                  subjectId: subject.id,
                  title: `${subject.name} — Ders Değerlendirme Testi`,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0B4F8A] hover:bg-[#083B68] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>Ders Testi Başlat ({totalQ} soru havuzu)</span>
            </button>
            <span className="text-xs font-mono text-slate-600 dark:text-slate-300 tabular-nums">
              Tamamlanan: {completedCount} / {allTopics.length} konu
            </span>
          </div>
        </div>
        {subject.heroImage && (
          <div className="lg:col-span-4 min-h-[200px] bg-slate-100 dark:bg-slate-900">
            <img
              src={subject.heroImage}
              alt={`${subject.name} dersi kapak görseli`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </section>

      <div className="space-y-5">
        {subject.units.map((unit) => (
          <section
            key={unit.id}
            className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
          >
            <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {unit.order}. {unit.kindLabel} · Önerilen süre: {unit.recommendedWeeks} hafta
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                  {unit.title}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{unit.description}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onStartQuiz({
                    mode: 'unite',
                    subjectId: subject.id,
                    unitId: unit.id,
                    title: `${subject.name} · ${unit.title} Ünite Testi`,
                  })
                }
                className="self-start sm:self-center px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap cursor-pointer"
              >
                Ünite Testi Çöz
              </button>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {unit.topics.map((topic) => {
                const done = completedSet.has(topic.id);
                const qCount = questionCountsByTopic[topic.id] ?? 30;
                return (
                  <div
                    key={topic.id}
                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenTopic(topic.id)}
                      className="flex items-start gap-3 text-left flex-1 cursor-pointer"
                    >
                      {done ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-label="Tamamlandı" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600 shrink-0 mt-0.5" aria-label="Tamamlanmadı" />
                      )}
                      <div>
                        <div className="font-display text-base font-semibold text-slate-900 dark:text-white">
                          {topic.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          <span className="font-mono">{topic.outcomeCode}</span> · {qCount} özgün soru ·{' '}
                          {topic.subtopics.slice(0, 2).join(', ')}
                        </div>
                      </div>
                    </button>
                    <div className="flex items-center gap-2 pl-8 sm:pl-0 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenTopic(topic.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium hover:opacity-90 cursor-pointer whitespace-nowrap"
                      >
                        <span>Konuyu Aç</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onStartQuiz({
                            mode: 'konu',
                            subjectId: subject.id,
                            unitId: unit.id,
                            topicId: topic.id,
                            title: `${topic.title} — Konu Testi`,
                          })
                        }
                        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                      >
                        Test ({qCount})
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

interface TopicViewProps {
  subject: Subject;
  unit: Unit;
  topic: Topic;
  topicQuestions: Question[];
  isCompleted: boolean;
  isBookmarked: boolean;
  onToggleComplete: (topicId: string) => void;
  onToggleBookmark: (topicId: string) => void;
  onBackToSubject: (subjectId: string) => void;
  onStartTopicTest: () => void;
  onAskTutor: () => void;
}

export function TopicView({
  subject,
  unit,
  topic,
  topicQuestions,
  isCompleted,
  isBookmarked,
  onToggleComplete,
  onToggleBookmark,
  onBackToSubject,
  onStartTopicTest,
  onAskTutor,
}: TopicViewProps) {
  const [revealedCheck, setRevealedCheck] = useState<Record<number, boolean>>({});
  const [showKeyPreview, setShowKeyPreview] = useState(false);

  const previewQuestions = topicQuestions.slice(0, 6);

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onBackToSubject(subject.id)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{subject.name} · {unit.title}</span>
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleBookmark(topic.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap ${
              isBookmarked
                ? 'border-[#0B4F8A] text-[#0B4F8A] dark:text-sky-300 bg-[#0B4F8A]/5'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>{isBookmarked ? 'Kaydedildi' : 'Kaydet'}</span>
          </button>
          <button
            type="button"
            onClick={onAskTutor}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <BrainCircuit className="w-3.5 h-3.5 text-[#0B4F8A] dark:text-sky-300" />
            <span>AI Öğretmene Sor</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleComplete(topic.id)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
              isCompleted
                ? 'bg-emerald-700 text-white hover:bg-emerald-800'
                : 'bg-[#0B4F8A] text-white hover:bg-[#083B68]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isCompleted ? 'Tamamlandı (+30 XP)' : 'Konuyu Tamamla'}</span>
          </button>
        </div>
      </div>

      {/* 1. Konunun adı ve müfredattaki yeri */}
      <article className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="h-1.5 w-full" style={{ backgroundColor: subject.accentHex }} />
        <div className="p-6 sm:p-10 space-y-10 max-w-4xl">
          <header className="space-y-3 pb-6 border-b border-slate-200 dark:border-slate-800">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              01. {topic.curriculumPlace} · <span className="font-mono">{topic.outcomeCode}</span> · {topic.verificationStatus}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
              {topic.title}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Alt konular: {topic.subtopics.join(' · ')}
            </p>
          </header>

          {/* 2. Öğrenme hedefleri & 3. Konuya giriş & 4. Ön bilgiler (sıralı) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <section className="space-y-2.5">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                02. Öğrenme Hedefleri
              </h2>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                {topic.objectives.map((o, i) => (
                  <li key={i}>{o}</li>
                ))}
              </ul>
            </section>
            <section className="space-y-2.5">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                03. Konuya Giriş
              </h2>
              <p className="text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed">{topic.intro}</p>
            </section>
          </div>

          <section className="space-y-2.5 pt-6 border-t border-slate-100 dark:border-slate-800">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              04. Öğrencinin Ön Bilgileri
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
              {topic.prerequisites.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          </section>

          {/* 5. Ayrıntılı konu anlatımı */}
          <section className="space-y-3 pt-6 border-t border-slate-100 dark:border-slate-800">
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
              05. Ayrıntılı Konu Anlatımı
            </h2>
            <div className="space-y-4 text-[15px] text-slate-700 dark:text-slate-300 leading-[1.75]">
              {topic.detailedExplanation.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </section>

          {/* 6. Adım adım açıklamalar */}
          <section className="space-y-3 pt-6 border-t border-slate-100 dark:border-slate-800">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              06. Adım Adım Çözüm Yöntemi
            </h2>
            <ol className="space-y-3">
              {topic.stepByStep.map((s, i) => (
                <li
                  key={i}
                  className="p-4 rounded-lg bg-[#F6F8FB] dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                >
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">{s.step}</div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{s.explanation}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* 7. Günlük hayattan örnekler */}
          <section className="space-y-2.5 pt-6 border-t border-slate-100 dark:border-slate-800">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              07. Günlük Hayattan Örnekler
            </h2>
            <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
              {topic.dailyLifeExamples.map((ex, i) => (
                <li key={i}>{ex}</li>
              ))}
            </ul>
          </section>

          {/* 8. Görsel anlatım & etkileşimli laboratuvar */}
          <section className="space-y-3 pt-6 border-t border-slate-100 dark:border-slate-800">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              08. Görsel ve Etkileşimli Anlatım
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">{topic.visualSummary}</p>
            <InteractiveLab labType={topic.labType} />
          </section>

          {/* 9. Şema ve diyagramlar */}
          <section className="space-y-3 pt-6 border-t border-slate-100 dark:border-slate-800">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              09. Şema ve Diyagram: {topic.diagramTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {topic.diagramNodes.map((n, i) => (
                <div
                  key={i}
                  className="p-4 rounded-lg bg-[#F6F8FB] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1"
                >
                  <div className="font-mono text-[11px] text-[#0B4F8A] dark:text-sky-300">
                    {String(i + 1).padStart(2, '0')} {n.relation ? `· ${n.relation}` : ''}
                  </div>
                  <div className="font-display text-sm font-bold text-slate-900 dark:text-white">{n.label}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{n.detail}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 10. Çözümlü örnekler */}
          <section className="space-y-4 pt-6 border-t border-slate-100 dark:border-slate-800">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              10. Çözümlü Örnekler
            </h2>
            {topic.solvedExamples.map((ex, i) => (
              <div
                key={i}
                className="p-5 rounded-lg bg-[#F6F8FB] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="font-display text-sm font-bold text-slate-900 dark:text-white">{ex.title}</div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{ex.problem}</p>
                <ol className="space-y-1 text-sm text-slate-600 dark:text-slate-300 list-decimal pl-5">
                  {ex.steps.map((st, sIdx) => (
                    <li key={sIdx}>{st}</li>
                  ))}
                </ol>
                <div className="text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-400 pt-1">
                  Sonuç: {ex.answer}
                </div>
              </div>
            ))}
          </section>

          {/* 11. Sık yapılan hatalar */}
          <section className="space-y-3 pt-6 border-t border-slate-100 dark:border-slate-800">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              11. Sık Yapılan Hatalar ve Doğruları
            </h2>
            <div className="space-y-3">
              {topic.commonMistakes.map((cm, i) => (
                <div
                  key={i}
                  className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm"
                >
                  <div>
                    <span className="block text-xs font-semibold text-red-700 dark:text-red-400">✗ Yaygın Hata</span>
                    <span className="text-slate-700 dark:text-slate-300">{cm.mistake}</span>
                  </div>
                  <div>
                    <span className="block text-xs font-semibold text-emerald-700 dark:text-emerald-400">✓ Doğru Yaklaşım</span>
                    <span className="text-slate-700 dark:text-slate-300">{cm.correction}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 12. Konu özeti & 13. Önemli bilgiler */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-100 dark:border-slate-800">
            <section className="space-y-2.5">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                12. Konu Özeti
              </h2>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                {topic.summary.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </section>
            <section className="space-y-2.5">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                13. Önemli Bilgiler ve Formüller
              </h2>
              <dl className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg">
                {topic.keyFacts.map((kf, i) => (
                  <div key={i} className="px-4 py-2.5 flex items-center justify-between gap-3 text-xs">
                    <dt className="font-medium text-slate-600 dark:text-slate-400">{kf.term}</dt>
                    <dd className="font-mono font-semibold text-slate-900 dark:text-white text-right">{kf.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>

          {/* 14. Öğrenme kontrol soruları */}
          <section className="space-y-3 pt-6 border-t border-slate-100 dark:border-slate-800">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              14. Öğrenme Kontrol Soruları
            </h2>
            <div className="space-y-3">
              {topic.checkQuestions.map((cq, i) => (
                <div
                  key={i}
                  className="p-4 rounded-lg bg-[#F6F8FB] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2"
                >
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{cq.prompt}</p>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setRevealedCheck((r) => ({ ...r, [i]: !r[i] }))}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B4F8A] dark:text-sky-300 hover:underline cursor-pointer"
                    >
                      {revealedCheck[i] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{revealedCheck[i] ? 'Yanıtı Gizle' : 'İpucu ve Yanıtı Göster'}</span>
                    </button>
                  </div>
                  {revealedCheck[i] && (
                    <div className="text-xs text-slate-700 dark:text-slate-300 pt-1 space-y-0.5">
                      <div><strong>İpucu:</strong> {cq.hint}</div>
                      <div className="font-mono text-emerald-700 dark:text-emerald-400">
                        <strong>Doğru Yanıt:</strong> {cq.answer}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* 15. Konu testi, 16. Cevap anahtarı, 17. Ayrıntılı çözümler */}
          <section className="space-y-4 pt-6 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  15–17. Konu Testi, Cevap Anahtarı ve Çözümler
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                  Bu konu için doğrulanmış {topicQuestions.length} özgün soru hazır (Kolay · Orta · Zor).
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowKeyPreview((p) => !p)}
                  className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                >
                  {showKeyPreview ? 'Önizlemeyi Kapat' : 'Cevap Anahtarını İncele'}
                </button>
                <button
                  type="button"
                  onClick={onStartTopicTest}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B4F8A] hover:bg-[#083B68] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  <ClipboardCheck className="w-4 h-4" />
                  <span>İnteraktif Konu Testini Başlat</span>
                </button>
              </div>
            </div>

            {showKeyPreview && (
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {previewQuestions.map((q, idx) => (
                  <div key={q.id} className="p-4 space-y-1">
                    <div className="text-slate-500 dark:text-slate-400 font-mono">
                      Soru {idx + 1} · {q.difficulty} · {q.type}
                    </div>
                    <p className="text-slate-900 dark:text-white font-medium">{q.stem}</p>
                    <p className="text-emerald-700 dark:text-emerald-400 font-mono">
                      Cevap: {q.correctAnswer}
                    </p>
                    <p className="text-slate-600 dark:text-slate-300">
                      <strong>Çözüm:</strong> {q.detailedSolution}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 18. İlgili öğrenme çıktısı & Kaynak */}
          <footer className="pt-6 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              18. Resmî Öğrenme Çıktısı ve Kaynak Bilgisi
            </h2>
            <p>
              <strong className="font-mono text-slate-900 dark:text-white">{topic.outcomeCode}:</strong>{' '}
              {topic.outcomeText}
            </p>
            <p>
              Kaynak: {topic.source} · Doğrulama: {topic.verificationStatus} · Güncelleme: {topic.updatedAt} · MADE BY ATB
            </p>
          </footer>
        </div>
      </article>
    </div>
  );
}
