import React, { useEffect, useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CheckCircle2, Clock, Download, MinusCircle, RotateCcw, XCircle } from 'lucide-react';
import type { Difficulty, Question, QuestionType, QuizAttempt, StudentProgress, Subject } from '../types/curriculum';
import { buildQuizAttempt } from '../utils/analytics';
import { downloadTurkishPdf } from '../utils/pdfReports';

export interface QuizLaunchPreset {
  mode: QuizAttempt['mode'];
  subjectId?: string;
  unitId?: string;
  topicId?: string;
  title?: string;
}

interface TestCenterViewProps {
  subjects: Subject[];
  questionBank: Question[];
  progress: StudentProgress;
  preset: QuizLaunchPreset | null;
  onClearPreset: () => void;
  onCompleteAttempt: (attempt: QuizAttempt) => void;
}

const ALL_TYPES: QuestionType[] = [
  'Çoktan Seçmeli',
  'Doğru / Yanlış',
  'Boşluk Doldurma',
  'Eşleştirme',
  'Kısa Cevap',
  'Açık Uçlu',
  'Problem Çözme',
  'Grafik ve Tablo Yorumlama',
  'Görsel Yorumlama',
];

function deterministicSample(pool: Question[], count: number, seed: number): Question[] {
  const copy = [...pool];
  let s = seed || 1;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

export function TestCenterView({
  subjects,
  questionBank,
  progress,
  preset,
  onClearPreset,
  onCompleteAttempt,
}: TestCenterViewProps) {
  const [mode, setMode] = useState<QuizAttempt['mode']>('konu');
  const [subjectId, setSubjectId] = useState<string>(subjects[0]?.id ?? 'matematik');
  const [unitId, setUnitId] = useState<string>(subjects[0]?.units[0]?.id ?? '');
  const [topicId, setTopicId] = useState<string>(subjects[0]?.units[0]?.topics[0]?.id ?? '');
  const [difficulty, setDifficulty] = useState<'Tümü' | Difficulty>('Tümü');
  const [qType, setQType] = useState<'Tümü' | QuestionType>('Tümü');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [timedMinutes, setTimedMinutes] = useState<number>(0);

  // Active exam state
  const [activeQuestions, setActiveQuestions] = useState<Question[] | null>(null);
  const [activeTitle, setActiveTitle] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [startedAtIso, setStartedAtIso] = useState('');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [finishedAttempt, setFinishedAttempt] = useState<QuizAttempt | null>(null);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'blank' | 'correct'>('all');

  const selectedSubject = subjects.find((s) => s.id === subjectId) ?? subjects[0];
  const selectedUnit = selectedSubject?.units.find((u) => u.id === unitId) ?? selectedSubject?.units[0];

  const startSession = (
    pool: Question[],
    title: string,
    sessionMode: QuizAttempt['mode'],
    count: number,
    timeLimitMin = 0,
    sId?: string,
    uId?: string,
    tId?: string
  ) => {
    const picked = deterministicSample(pool, count, Date.now() & 0xffff);
    if (picked.length === 0) return;
    setMode(sessionMode);
    if (sId) setSubjectId(sId);
    if (uId) setUnitId(uId);
    if (tId) setTopicId(tId);
    setActiveQuestions(picked);
    setActiveTitle(title);
    setAnswers({});
    setCurrentIdx(0);
    setStartedAtIso(new Date().toISOString());
    setElapsedSec(0);
    setTimedMinutes(timeLimitMin);
    setFinishedAttempt(null);
    setReviewFilter('all');
  };

  // Handle preset launches from Subject / Topic views
  useEffect(() => {
    if (!preset) return;
    let pool = questionBank;
    if (preset.mode === 'tekrar') {
      const wrongSet = new Set(progress.wrongQuestionIds);
      pool = questionBank.filter((q) => wrongSet.has(q.id));
    } else if (preset.topicId) {
      pool = questionBank.filter((q) => q.topicId === preset.topicId);
    } else if (preset.unitId) {
      pool = questionBank.filter((q) => q.unitId === preset.unitId);
    } else if (preset.subjectId) {
      pool = questionBank.filter((q) => q.subjectId === preset.subjectId);
    }
    if (pool.length > 0) {
      startSession(
        pool,
        preset.title || 'Değerlendirme Testi',
        preset.mode,
        preset.mode === 'deneme' ? 20 : Math.min(10, pool.length),
        preset.mode === 'deneme' ? 25 : 0,
        preset.subjectId,
        preset.unitId,
        preset.topicId
      );
    }
    onClearPreset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset]);

  // Timer tick
  useEffect(() => {
    if (!activeQuestions || finishedAttempt) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeQuestions, finishedAttempt]);

  // Auto-submit when timed exam expires
  useEffect(() => {
    if (activeQuestions && !finishedAttempt && timedMinutes > 0 && elapsedSec >= timedMinutes * 60) {
      handleSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsedSec, timedMinutes, activeQuestions, finishedAttempt]);

  const matchingPool = useMemo(() => {
    return questionBank.filter((q) => {
      if (mode === 'tekrar') {
        if (!progress.wrongQuestionIds.includes(q.id)) return false;
      } else if (mode === 'konu' && topicId) {
        if (q.topicId !== topicId) return false;
      } else if (mode === 'unite' && unitId) {
        if (q.unitId !== unitId) return false;
      } else if (mode === 'ders' && subjectId) {
        if (q.subjectId !== subjectId) return false;
      }
      if (difficulty !== 'Tümü' && q.difficulty !== difficulty) return false;
      if (qType !== 'Tümü' && q.type !== qType) return false;
      return true;
    });
  }, [questionBank, mode, subjectId, unitId, topicId, difficulty, qType, progress.wrongQuestionIds]);

  const handleSubmit = () => {
    if (!activeQuestions) return;
    const attempt = buildQuizAttempt({
      id: `att-${Date.now()}`,
      title: activeTitle,
      mode,
      subjectId: mode === 'karma' || mode === 'deneme' || mode === 'tekrar' ? undefined : subjectId,
      unitId: mode === 'unite' || mode === 'konu' ? unitId : undefined,
      topicId: mode === 'konu' ? topicId : undefined,
      questions: activeQuestions,
      answers,
      startedAt: startedAtIso || new Date().toISOString(),
      durationSec: Math.max(1, elapsedSec),
    });
    setFinishedAttempt(attempt);
    onCompleteAttempt(attempt);
  };

  const formatSec = (s: number) => {
    const mm = Math.floor(Math.max(0, s) / 60);
    const ss = Math.max(0, s) % 60;
    return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
  };

  const exportAttemptPdf = (attempt: QuizAttempt, qs: Question[]) => {
    const qMap = new Map(qs.map((q) => [q.id, q]));
    downloadTurkishPdf({
      fileName: `ATB-AKADEMI-9-SINAV-SONUC-${attempt.id.slice(-5)}.pdf`,
      title: 'Sınav ve Hata Analiz Raporu',
      subtitle: attempt.title,
      metaLine: `Öğrenci: ${progress.studentName} · Süre: ${formatSec(attempt.durationSec)} · MADE BY ATB`,
      sections: [
        {
          heading: '1. Özet Sonuç',
          metrics: [
            { label: 'Başarı Yüzdesi', value: `%${attempt.scorePercent}` },
            { label: 'Doğru', value: String(attempt.correctCount) },
            { label: 'Yanlış', value: String(attempt.wrongCount) },
            { label: 'Boş', value: String(attempt.blankCount) },
          ],
        },
        {
          heading: '2. Soru Bazlı Ayrıntılı Analiz',
          table: {
            headers: ['#', 'Durum', 'Kazanım', 'Yanıtınız', 'Doğru Cevap', 'Kısa Açıklama'],
            colWidths: [0.05, 0.1, 0.12, 0.15, 0.16, 0.42],
            rows: attempt.records.map((r, i) => {
              const q = qMap.get(r.questionId);
              return [
                String(i + 1),
                r.status === 'correct' ? 'Doğru' : r.status === 'wrong' ? 'Yanlış' : 'Boş',
                q?.outcomeCode ?? '-',
                r.userAnswer || '(Boş)',
                r.correctAnswer,
                r.status === 'wrong' ? q?.misconceptionFeedback ?? '' : q?.detailedSolution ?? '',
              ];
            }),
          },
        },
      ],
    });
  };

  // ===== POST-EXAM REVIEW SCREEN =====
  if (finishedAttempt && activeQuestions) {
    const qMap = new Map(activeQuestions.map((q) => [q.id, q]));
    const visibleRecords = finishedAttempt.records.filter(
      (r) => reviewFilter === 'all' || r.status === reviewFilter
    );

    return (
      <div className="space-y-8">
        <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
            <div>
              <p className="text-xs text-slate-500 font-mono">
                Ölçme-Değerlendirme Sonucu · +{finishedAttempt.xpEarned} XP · Süre: {formatSec(finishedAttempt.durationSec)}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
                {finishedAttempt.title}
              </h1>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => exportAttemptPdf(finishedAttempt, activeQuestions)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
              >
                <Download className="w-4 h-4" />
                <span>Sonuç Raporu (PDF)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveQuestions(null);
                  setFinishedAttempt(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B4F8A] hover:bg-[#083B68] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Yeni Test Oluştur</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 tabular-nums">
            <div className="p-4 rounded-lg bg-[#F6F8FB] dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500">Başarı</div>
              <div className="font-mono text-2xl font-bold text-[#0B4F8A] dark:text-sky-300 mt-1">
                %{finishedAttempt.scorePercent}
              </div>
            </div>
            <div className="p-4 rounded-lg bg-[#F6F8FB] dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500">Doğru</div>
              <div className="font-mono text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                {finishedAttempt.correctCount}
              </div>
            </div>
            <div className="p-4 rounded-lg bg-[#F6F8FB] dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500">Yanlış (Tekrara eklendi)</div>
              <div className="font-mono text-2xl font-bold text-red-700 dark:text-red-400 mt-1">
                {finishedAttempt.wrongCount}
              </div>
            </div>
            <div className="p-4 rounded-lg bg-[#F6F8FB] dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-500">Boş</div>
              <div className="font-mono text-2xl font-bold text-slate-700 dark:text-slate-300 mt-1">
                {finishedAttempt.blankCount}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 w-fit">
            {[
              { k: 'all' as const, label: `Tümü (${finishedAttempt.totalQuestions})` },
              { k: 'wrong' as const, label: `Yanlışlar (${finishedAttempt.wrongCount})` },
              { k: 'blank' as const, label: `Boşlar (${finishedAttempt.blankCount})` },
              { k: 'correct' as const, label: `Doğrular (${finishedAttempt.correctCount})` },
            ].map((f) => (
              <button
                key={f.k}
                type="button"
                onClick={() => setReviewFilter(f.k)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                  reviewFilter === f.k
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {visibleRecords.map((rec) => {
              const q = qMap.get(rec.questionId);
              if (!q) return null;
              const qNum = finishedAttempt.records.findIndex((r) => r.questionId === rec.questionId) + 1;
              return (
                <div
                  key={rec.questionId}
                  className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F6F8FB] dark:bg-slate-900 space-y-2.5 text-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-slate-500">
                      Soru {qNum} · {q.subjectName} · {q.outcomeCode} · {q.difficulty} · {q.type}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        rec.status === 'correct'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : rec.status === 'wrong'
                            ? 'text-red-700 dark:text-red-400'
                            : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {rec.status === 'correct' && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {rec.status === 'wrong' && <XCircle className="w-3.5 h-3.5" />}
                      {rec.status === 'blank' && <MinusCircle className="w-3.5 h-3.5" />}
                      {rec.status === 'correct' ? 'Doğru' : rec.status === 'wrong' ? 'Yanlış' : 'Boş Bırakıldı'}
                    </span>
                  </div>
                  <p className="font-medium text-slate-900 dark:text-white">{q.stem}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                    <div>
                      <span className="text-slate-500">Senin yanıtın: </span>
                      <strong className={rec.status === 'correct' ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}>
                        {rec.userAnswer || '(Boş bırakıldı)'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Doğru cevap: </span>
                      <strong className="text-emerald-700 dark:text-emerald-400 font-mono">{q.correctAnswer}</strong>
                    </div>
                  </div>
                  {rec.status !== 'correct' && (
                    <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-xs text-amber-950 dark:text-amber-200">
                      <strong>Öğretici Hata Geri Bildirimi:</strong> {q.misconceptionFeedback}
                    </div>
                  )}
                  <div className="text-xs text-slate-700 dark:text-slate-300">
                    <strong>Ayrıntılı Çözüm:</strong> {q.detailedSolution}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ===== ACTIVE EXAM RUNNER =====
  if (activeQuestions) {
    const q = activeQuestions[currentIdx];
    const currentAns = answers[q.id] ?? '';
    const remaining = timedMinutes > 0 ? timedMinutes * 60 - elapsedSec : null;
    const answeredCount = activeQuestions.filter((item) => (answers[item.id] ?? '').trim().length > 0).length;

    const updateMatchPair = (left: string, right: string) => {
      if (!q.matchingPairs) return;
      const map = new Map<string, string>();
      currentAns.split('|').forEach((part) => {
        const [l, r] = part.split('=');
        if (l && r) map.set(l.trim(), r.trim());
      });
      if (right) map.set(left, right);
      else map.delete(left);
      const serialized = q.matchingPairs
        .map((p) => (map.get(p.left) ? `${p.left}=${map.get(p.left)}` : ''))
        .filter(Boolean)
        .join(' | ');
      setAnswers((prev) => ({ ...prev, [q.id]: serialized }));
    };

    const getMatchValue = (left: string) => {
      const part = currentAns
        .split('|')
        .map((s) => s.trim())
        .find((s) => s.startsWith(`${left}=`));
      return part ? part.slice(left.length + 1) : '';
    };

    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-base font-bold text-slate-900 dark:text-white">{activeTitle}</h1>
            <p className="text-xs text-slate-500 font-mono tabular-nums">
              Soru {currentIdx + 1} / {activeQuestions.length} · Yanıtlanan: {answeredCount}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
              <Clock className="w-4 h-4 text-[#0B4F8A] dark:text-sky-300" />
              {remaining !== null ? `Kalan ${formatSec(remaining)}` : formatSec(elapsedSec)}
            </span>
            <button
              type="button"
              onClick={handleSubmit}
              className="px-4 py-2 rounded-lg bg-[#0B4F8A] hover:bg-[#083B68] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              Testi Bitir
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
            {q.subjectName} · {q.outcomeCode} · {q.difficulty} · {q.type}
          </div>

          {q.visualCaption && (
            <div className="p-4 rounded-lg bg-[#F6F8FB] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-mono text-slate-700 dark:text-slate-200">
              {q.visualCaption}
            </div>
          )}

          {q.chartData && (
            <div className="h-52 w-full bg-[#F6F8FB] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
              <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">{q.chartData.title}</div>
              <ResponsiveContainer width="100%" height="88%">
                <BarChart data={q.chartData.points}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#0B4F8A" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          <p className="text-base sm:text-lg font-medium text-slate-900 dark:text-white leading-relaxed">{q.stem}</p>

          {/* Answer input according to question type */}
          {q.options && q.options.length > 0 ? (
            <div className="space-y-2.5" role="radiogroup" aria-label="Soru seçenekleri">
              {q.options.map((opt, oIdx) => {
                const selected = currentAns === opt;
                const letter = q.options!.length === 2 ? '' : `${String.fromCharCode(65 + oIdx)}) `;
                return (
                  <button
                    key={opt}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                    className={`w-full text-left px-4 py-3.5 rounded-lg border text-sm transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#0B4F8A] text-white border-[#0B4F8A] font-medium'
                        : 'bg-[#F6F8FB] dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-[#0B4F8A]'
                    }`}
                  >
                    <span className="font-mono text-xs mr-1.5 opacity-80">{letter}</span>
                    {opt}
                  </button>
                );
              })}
            </div>
          ) : q.type === 'Eşleştirme' && q.matchingPairs ? (
            <div className="space-y-3">
              {q.matchingPairs.map((pair) => {
                const rightOptions = [...q.matchingPairs!.map((p) => p.right)].sort();
                return (
                  <label
                    key={pair.left}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-3 rounded-lg bg-[#F6F8FB] dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs"
                  >
                    <span className="sm:col-span-4 font-semibold text-slate-900 dark:text-white">{pair.left}</span>
                    <select
                      value={getMatchValue(pair.left)}
                      onChange={(e) => updateMatchPair(pair.left, e.target.value)}
                      className="sm:col-span-8 px-3 py-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                    >
                      <option value="">Eşleşen açıklamayı seç...</option>
                      {rightOptions.map((ro) => (
                        <option key={ro} value={ro}>
                          {ro}
                        </option>
                      ))}
                    </select>
                  </label>
                );
              })}
            </div>
          ) : q.type === 'Açık Uçlu' ? (
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Açık uçlu yanıtınız (temel kavramı ve çözüm adımlarını yazın):
              </span>
              <textarea
                rows={4}
                value={currentAns}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                placeholder="Yanıtınızı ve gerekçenizi yazın..."
                className="w-full p-3.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F6F8FB] dark:bg-slate-900"
              />
            </label>
          ) : (
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Yanıtınız:</span>
              <input
                type="text"
                value={currentAns}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                placeholder="Cevabınızı buraya yazın..."
                className="w-full px-4 py-3 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F6F8FB] dark:bg-slate-900"
              />
            </label>
          )}

          {/* Question navigation */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium disabled:opacity-40 cursor-pointer"
              >
                ← Önceki
              </button>
              <button
                type="button"
                onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: '' }))}
                className="px-3 py-2 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
              >
                Boş Bırak
              </button>
            </div>
            {currentIdx < activeQuestions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.min(activeQuestions.length - 1, i + 1))}
                className="px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-semibold cursor-pointer"
              >
                Sonraki →
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="px-5 py-2 rounded-lg bg-[#0B4F8A] hover:bg-[#083B68] text-white text-xs font-semibold cursor-pointer"
              >
                Sınavı Tamamla ve Değerlendir
              </button>
            )}
          </div>
        </div>

        {/* Question number palette */}
        <div className="flex flex-wrap gap-1.5">
          {activeQuestions.map((item, i) => {
            const filled = (answers[item.id] ?? '').trim().length > 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCurrentIdx(i)}
                aria-label={`Soru ${i + 1}`}
                className={`w-9 h-9 rounded-md text-xs font-mono font-semibold border cursor-pointer tabular-nums ${
                  i === currentIdx
                    ? 'bg-[#0B4F8A] text-white border-[#0B4F8A]'
                    : filled
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                      : 'bg-white dark:bg-[#0F172A] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ===== TEST BUILDER SCREEN =====
  return (
    <div className="space-y-8">
      <header className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Özgün Soru Bankası · {questionBank.length.toLocaleString('tr-TR')} Doğrulanmış Soru · 9 Soru Türü
        </p>
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white mt-1">
          Test ve Deneme Merkezi
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
          Konu, ünite, ders, karma veya süreli genel deneme sınavı oluştur; yanlış yaptığın her soruda öğretici kavram yanılgısı geri bildirimi al ve tekrar kuyruğunda pekiştir.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-8 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">1. Sınav Türü</span>
            <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
              {([
                ['konu', 'Konu Testi'],
                ['unite', 'Ünite Testi'],
                ['ders', 'Ders Testi'],
                ['karma', 'Karma Test'],
                ['deneme', 'Genel Deneme'],
                ['tekrar', `Yanlış Tekrarı (${progress.wrongQuestionIds.length})`],
              ] as const).map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setMode(m);
                    if (m === 'deneme') {
                      setQuestionCount(20);
                      setTimedMinutes(25);
                    }
                  }}
                  className={`px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    mode === m
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {(mode === 'konu' || mode === 'unite' || mode === 'ders') && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <label className="block space-y-1">
                <span className="font-medium text-slate-600 dark:text-slate-300">Ders</span>
                <select
                  value={subjectId}
                  onChange={(e) => {
                    const nextS = subjects.find((s) => s.id === e.target.value);
                    setSubjectId(e.target.value);
                    setUnitId(nextS?.units[0]?.id ?? '');
                    setTopicId(nextS?.units[0]?.topics[0]?.id ?? '');
                  }}
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F6F8FB] dark:bg-slate-900"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>

              {(mode === 'unite' || mode === 'konu') && selectedSubject && (
                <label className="block space-y-1">
                  <span className="font-medium text-slate-600 dark:text-slate-300">Ünite / Tema</span>
                  <select
                    value={unitId}
                    onChange={(e) => {
                      const nextU = selectedSubject.units.find((u) => u.id === e.target.value);
                      setUnitId(e.target.value);
                      setTopicId(nextU?.topics[0]?.id ?? '');
                    }}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F6F8FB] dark:bg-slate-900"
                  >
                    {selectedSubject.units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.order}. {u.title}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {mode === 'konu' && selectedUnit && (
                <label className="block space-y-1">
                  <span className="font-medium text-slate-600 dark:text-slate-300">Konu</span>
                  <select
                    value={topicId}
                    onChange={(e) => setTopicId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F6F8FB] dark:bg-slate-900"
                  >
                    {selectedUnit.topics.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <label className="block space-y-1">
              <span className="font-medium text-slate-600 dark:text-slate-300">Zorluk</span>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as 'Tümü' | Difficulty)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F6F8FB] dark:bg-slate-900"
              >
                <option value="Tümü">Tümü (Dengeli)</option>
                <option value="Kolay">Kolay</option>
                <option value="Orta">Orta</option>
                <option value="Zor">Zor</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-medium text-slate-600 dark:text-slate-300">Soru Türü</span>
              <select
                value={qType}
                onChange={(e) => setQType(e.target.value as 'Tümü' | QuestionType)}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F6F8FB] dark:bg-slate-900"
              >
                <option value="Tümü">Tüm Türler (9)</option>
                {ALL_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-medium text-slate-600 dark:text-slate-300">Soru Sayısı</span>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F6F8FB] dark:bg-slate-900 font-mono"
              >
                <option value={5}>5 soru</option>
                <option value={10}>10 soru</option>
                <option value={15}>15 soru</option>
                <option value={20}>20 soru</option>
                <option value={30}>30 soru</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-medium text-slate-600 dark:text-slate-300">Süre Sınırı</span>
              <select
                value={timedMinutes}
                onChange={(e) => setTimedMinutes(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-[#F6F8FB] dark:bg-slate-900 font-mono"
              >
                <option value={0}>Süresiz</option>
                <option value={10}>10 dakika</option>
                <option value={20}>20 dakika</option>
                <option value={30}>30 dakika</option>
                <option value={45}>45 dakika</option>
              </select>
            </label>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
              Eşleşen havuz: <strong className="font-mono text-slate-900 dark:text-white">{matchingPool.length}</strong> soru
            </div>
            <button
              type="button"
              disabled={matchingPool.length === 0}
              onClick={() => {
                const title =
                  mode === 'tekrar'
                    ? 'Yanlış Soru Tekrar Testi'
                    : mode === 'deneme'
                      ? '9. Sınıf Genel Deneme Sınavı'
                      : mode === 'karma'
                        ? '9. Sınıf Karma Test'
                        : mode === 'ders'
                          ? `${selectedSubject?.name} Ders Testi`
                          : mode === 'unite'
                            ? `${selectedSubject?.name} · ${selectedUnit?.title} Ünite Testi`
                            : `${selectedUnit?.topics.find((t) => t.id === topicId)?.title ?? 'Konu'} Testi`;
                startSession(matchingPool, title, mode, questionCount, timedMinutes, subjectId, unitId, topicId);
              }}
              className="px-6 py-3 rounded-lg bg-[#0B4F8A] hover:bg-[#083B68] disabled:opacity-40 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              Testi Başlat ({Math.min(questionCount, matchingPool.length)} Soru)
            </button>
          </div>
        </section>

        {/* Recent attempts sidebar */}
        <aside className="lg:col-span-4 bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
            Son Sınav Geçmişi
          </h2>
          {progress.attempts.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Henüz tamamlanmış bir test yok. Sol panelden ilk konu testini veya karma denemeni başlatabilirsin.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {progress.attempts.slice(0, 6).map((a) => (
                <div key={a.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium text-slate-900 dark:text-white truncate">{a.title}</div>
                    <div className="text-slate-500 tabular-nums">
                      {a.correctCount}D · {a.wrongCount}Y · {a.blankCount}B
                    </div>
                  </div>
                  <span className="font-mono font-bold text-[#0B4F8A] dark:text-sky-300 shrink-0 tabular-nums">
                    %{a.scorePercent}
                  </span>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
