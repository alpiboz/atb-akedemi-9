import type {
  BadgeDefinition,
  Question,
  QuizAttempt,
  QuizQuestionRecord,
  StudentProgress,
  Subject,
  WeeklyPlanDay,
} from '../types/curriculum';
import { ALL_SUBJECTS, getAllTopics } from '../data/curriculum';

export function getTodayIso(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function createInitialProgress(): StudentProgress {
  const today = getTodayIso();
  const prevDays = [4, 3, 2, 1].map((offset) => {
    const d = new Date();
    d.setDate(d.getDate() - offset);
    return {
      date: d.toISOString().slice(0, 10),
      minutes: 0,
      questionsSolved: 0,
      correctAnswers: 0,
      topicsCompleted: 0,
    };
  });

  return {
    studentName: 'Misafir Öğrenci',
    schoolType: 'Anadolu Lisesi',
    dailyGoalQuestions: 20,
    dailyGoalMinutes: 45,
    weeklyGoalTopics: 4,
    xp: 0,
    completedTopicIds: [],
    wrongQuestionIds: [],
    bookmarkedTopicIds: [],
    attempts: [],
    dailyLogs: [
      ...prevDays,
      {
        date: today,
        minutes: 0,
        questionsSolved: 0,
        correctAnswers: 0,
        topicsCompleted: 0,
      },
    ],
    updatedAt: new Date().toISOString(),
  };
}

export function normalizeAnswer(raw: string): string {
  return raw
    .trim()
    .toLocaleLowerCase('tr-TR')
    .replace(/\s+/g, ' ')
    .replace(/−/g, '-')
    .replace(/[.,;!?]+$/g, '');
}

export function evaluateAnswer(question: Question, rawAnswer: string): 'correct' | 'wrong' | 'blank' {
  const trimmed = rawAnswer.trim();
  if (!trimmed) return 'blank';

  const normUser = normalizeAnswer(trimmed);
  const normCorrect = normalizeAnswer(question.correctAnswer);

  if (question.type === 'Eşleştirme' && question.matchingPairs) {
    const expected = question.matchingPairs
      .map((p) => `${normalizeAnswer(p.left)}=${normalizeAnswer(p.right)}`)
      .sort()
      .join('|');
    const actual = trimmed
      .split('|')
      .map((part) => {
        const [l = '', r = ''] = part.split('=');
        return `${normalizeAnswer(l)}=${normalizeAnswer(r)}`;
      })
      .sort()
      .join('|');
    return expected === actual ? 'correct' : 'wrong';
  }

  if (normUser === normCorrect) return 'correct';

  if (question.acceptedAnswers?.some((a) => normalizeAnswer(a) === normUser)) {
    return 'correct';
  }

  // Open-ended rubric check: accept response mentioning key concept terms with sufficient length
  if (question.type === 'Açık Uçlu') {
    const keywords = (question.acceptedAnswers ?? []).map(normalizeAnswer).filter((k) => k.length >= 3);
    const hasKeyword = keywords.some((kw) => normUser.includes(kw));
    if (normUser.includes(normCorrect) || (hasKeyword && normUser.length >= 12)) {
      return 'correct';
    }
    return 'wrong';
  }

  return 'wrong';
}

export function buildQuizAttempt(params: {
  id: string;
  title: string;
  mode: QuizAttempt['mode'];
  subjectId?: string;
  unitId?: string;
  topicId?: string;
  questions: Question[];
  answers: Record<string, string>;
  startedAt: string;
  durationSec: number;
}): QuizAttempt {
  const { id, title, mode, subjectId, unitId, topicId, questions, answers, startedAt, durationSec } = params;
  const perQuestionSec = questions.length > 0 ? Math.max(1, Math.round(durationSec / questions.length)) : 0;

  let correctCount = 0;
  let wrongCount = 0;
  let blankCount = 0;

  const records: QuizQuestionRecord[] = questions.map((q) => {
    const userAnswer = answers[q.id] ?? '';
    const status = evaluateAnswer(q, userAnswer);
    if (status === 'correct') correctCount++;
    else if (status === 'wrong') wrongCount++;
    else blankCount++;

    return {
      questionId: q.id,
      topicId: q.topicId,
      subjectId: q.subjectId,
      difficulty: q.difficulty,
      type: q.type,
      userAnswer,
      correctAnswer: q.correctAnswer,
      status,
      timeSpentSec: perQuestionSec,
    };
  });

  const totalQuestions = questions.length;
  const scorePercent = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const xpEarned = correctCount * 10 + (scorePercent >= 80 && totalQuestions >= 5 ? 25 : 0);

  return {
    id,
    title,
    mode,
    subjectId,
    unitId,
    topicId,
    startedAt,
    completedAt: new Date().toISOString(),
    durationSec,
    totalQuestions,
    correctCount,
    wrongCount,
    blankCount,
    scorePercent,
    xpEarned,
    records,
  };
}

export function applyAttemptToProgress(progress: StudentProgress, attempt: QuizAttempt): StudentProgress {
  const wrongSet = new Set(progress.wrongQuestionIds);
  for (const r of attempt.records) {
    if (r.status === 'wrong') {
      wrongSet.add(r.questionId);
    } else if (r.status === 'correct') {
      wrongSet.delete(r.questionId);
    }
  }

  const today = getTodayIso();
  const minutesAdded = Math.max(1, Math.round(attempt.durationSec / 60));
  const solvedNow = attempt.correctCount + attempt.wrongCount;

  const logs = [...progress.dailyLogs];
  const idx = logs.findIndex((l) => l.date === today);
  if (idx >= 0) {
    logs[idx] = {
      ...logs[idx],
      minutes: logs[idx].minutes + minutesAdded,
      questionsSolved: logs[idx].questionsSolved + solvedNow,
      correctAnswers: logs[idx].correctAnswers + attempt.correctCount,
    };
  } else {
    logs.push({
      date: today,
      minutes: minutesAdded,
      questionsSolved: solvedNow,
      correctAnswers: attempt.correctCount,
      topicsCompleted: 0,
    });
  }

  return {
    ...progress,
    xp: progress.xp + attempt.xpEarned,
    wrongQuestionIds: Array.from(wrongSet),
    attempts: [attempt, ...progress.attempts].slice(0, 100),
    dailyLogs: logs.slice(-30),
    updatedAt: new Date().toISOString(),
  };
}

export function toggleTopicCompletion(progress: StudentProgress, topicId: string): StudentProgress {
  const exists = progress.completedTopicIds.includes(topicId);
  const completedTopicIds = exists
    ? progress.completedTopicIds.filter((id) => id !== topicId)
    : [...progress.completedTopicIds, topicId];

  const today = getTodayIso();
  const logs = [...progress.dailyLogs];
  const idx = logs.findIndex((l) => l.date === today);
  if (idx >= 0) {
    logs[idx] = {
      ...logs[idx],
      topicsCompleted: Math.max(0, logs[idx].topicsCompleted + (exists ? -1 : 1)),
    };
  }

  return {
    ...progress,
    completedTopicIds,
    xp: Math.max(0, progress.xp + (exists ? -30 : 30)),
    dailyLogs: logs,
    updatedAt: new Date().toISOString(),
  };
}

export interface SubjectStats {
  subjectId: string;
  subjectName: string;
  shortCode: string;
  accentHex: string;
  completedTopics: number;
  totalTopics: number;
  completionPercent: number;
  solved: number;
  correct: number;
  wrong: number;
  blank: number;
  accuracyPercent: number;
}

export interface TopicStats {
  topicId: string;
  topicName: string;
  subjectId: string;
  subjectName: string;
  unitName: string;
  completed: boolean;
  solved: number;
  correct: number;
  wrong: number;
  accuracyPercent: number;
  needsReview: boolean;
}

export function computeOverallSummary(progress: StudentProgress, subjects: Subject[] = ALL_SUBJECTS) {
  const allTopics = getAllTopics(subjects);
  const completedSet = new Set(progress.completedTopicIds);
  const totalTopics = allTopics.length;
  const completedTopics = allTopics.filter((t) => completedSet.has(t.topic.id)).length;

  let totalUnits = 0;
  let completedUnits = 0;
  let completedSubjects = 0;

  for (const s of subjects) {
    let subDone = s.units.length > 0;
    for (const u of s.units) {
      totalUnits++;
      const unitDone = u.topics.length > 0 && u.topics.every((t) => completedSet.has(t.id));
      if (unitDone) completedUnits++;
      else subDone = false;
    }
    if (subDone) completedSubjects++;
  }

  let totalCorrect = 0;
  let totalWrong = 0;
  let totalBlank = 0;
  for (const a of progress.attempts) {
    totalCorrect += a.correctCount;
    totalWrong += a.wrongCount;
    totalBlank += a.blankCount;
  }
  const totalSolved = totalCorrect + totalWrong;
  const accuracyPercent = totalSolved > 0 ? Math.round((totalCorrect / totalSolved) * 100) : 0;
  const overallProgressPercent = totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;

  const today = getTodayIso();
  const todayLog = progress.dailyLogs.find((l) => l.date === today) ?? {
    date: today,
    minutes: 0,
    questionsSolved: 0,
    correctAnswers: 0,
    topicsCompleted: 0,
  };
  const weeklyMinutes = progress.dailyLogs.slice(-7).reduce((acc, l) => acc + l.minutes, 0);
  const weeklyQuestions = progress.dailyLogs.slice(-7).reduce((acc, l) => acc + l.questionsSolved, 0);

  return {
    totalSubjects: subjects.length,
    completedSubjects,
    totalUnits,
    completedUnits,
    totalTopics,
    completedTopics,
    totalSolved,
    totalCorrect,
    totalWrong,
    totalBlank,
    accuracyPercent,
    overallProgressPercent,
    todayMinutes: todayLog.minutes,
    todayQuestions: todayLog.questionsSolved,
    weeklyMinutes,
    weeklyQuestions,
    reviewQueueCount: progress.wrongQuestionIds.length,
  };
}

export function computeSubjectStats(progress: StudentProgress, subjects: Subject[] = ALL_SUBJECTS): SubjectStats[] {
  const completedSet = new Set(progress.completedTopicIds);
  const agg: Record<string, { correct: number; wrong: number; blank: number }> = {};

  for (const attempt of progress.attempts) {
    for (const r of attempt.records) {
      if (!agg[r.subjectId]) agg[r.subjectId] = { correct: 0, wrong: 0, blank: 0 };
      agg[r.subjectId][r.status]++;
    }
  }

  return subjects.map((s) => {
    const topics = s.units.flatMap((u) => u.topics);
    const completedTopics = topics.filter((t) => completedSet.has(t.id)).length;
    const stats = agg[s.id] ?? { correct: 0, wrong: 0, blank: 0 };
    const solved = stats.correct + stats.wrong;
    return {
      subjectId: s.id,
      subjectName: s.name,
      shortCode: s.shortCode,
      accentHex: s.accentHex,
      completedTopics,
      totalTopics: topics.length,
      completionPercent: topics.length > 0 ? Math.round((completedTopics / topics.length) * 100) : 0,
      solved,
      correct: stats.correct,
      wrong: stats.wrong,
      blank: stats.blank,
      accuracyPercent: solved > 0 ? Math.round((stats.correct / solved) * 100) : 0,
    };
  });
}

export function computeTopicStats(progress: StudentProgress, subjects: Subject[] = ALL_SUBJECTS): TopicStats[] {
  const completedSet = new Set(progress.completedTopicIds);
  const agg: Record<string, { correct: number; wrong: number }> = {};

  for (const attempt of progress.attempts) {
    for (const r of attempt.records) {
      if (!agg[r.topicId]) agg[r.topicId] = { correct: 0, wrong: 0 };
      if (r.status === 'correct') agg[r.topicId].correct++;
      if (r.status === 'wrong') agg[r.topicId].wrong++;
    }
  }

  return getAllTopics(subjects).map(({ subject, unit, topic }) => {
    const s = agg[topic.id] ?? { correct: 0, wrong: 0 };
    const solved = s.correct + s.wrong;
    const accuracyPercent = solved > 0 ? Math.round((s.correct / solved) * 100) : 0;
    return {
      topicId: topic.id,
      topicName: topic.title,
      subjectId: subject.id,
      subjectName: subject.name,
      unitName: unit.title,
      completed: completedSet.has(topic.id),
      solved,
      correct: s.correct,
      wrong: s.wrong,
      accuracyPercent,
      needsReview: solved >= 2 && accuracyPercent < 70,
    };
  });
}

export function computeBadges(progress: StudentProgress): BadgeDefinition[] {
  const summary = computeOverallSummary(progress);
  const hasHighExam = progress.attempts.some((a) => a.totalQuestions >= 5 && a.scorePercent >= 80);
  const activeDays = progress.dailyLogs.filter((l) => l.questionsSolved > 0 || l.topicsCompleted > 0 || l.minutes > 0).length;

  return [
    {
      id: 'first-topic',
      title: 'İlk Adım',
      description: 'İlk 9. sınıf konusunu tamamla.',
      category: 'Başlangıç',
      unlocked: summary.completedTopics >= 1,
      progressText: `${Math.min(1, summary.completedTopics)} / 1 konu`,
    },
    {
      id: 'five-topics',
      title: 'Müfredat Kâşifi',
      description: '5 farklı konuyu başarıyla bitir.',
      category: 'Keşif',
      unlocked: summary.completedTopics >= 5,
      progressText: `${Math.min(5, summary.completedTopics)} / 5 konu`,
    },
    {
      id: 'first-quiz',
      title: 'Ölçme Bilinci',
      description: 'İlk konu veya ünite testini tamamla.',
      category: 'Başlangıç',
      unlocked: progress.attempts.length >= 1,
      progressText: `${Math.min(1, progress.attempts.length)} / 1 test`,
    },
    {
      id: 'fifty-questions',
      title: 'Soru Ustası',
      description: 'Toplam 50 özgün soru çöz.',
      category: 'Ustalık',
      unlocked: summary.totalSolved >= 50,
      progressText: `${Math.min(50, summary.totalSolved)} / 50 soru`,
    },
    {
      id: 'high-accuracy',
      title: 'Yüksek Doğruluk',
      description: 'En az 5 soruluk bir testte %80 ve üzeri başarı elde et.',
      category: 'Ustalık',
      unlocked: hasHighExam,
      progressText: hasHighExam ? 'Kazanıldı' : 'Hedef: %80+',
    },
    {
      id: 'consistent-study',
      title: 'Düzenli Çalışma',
      description: '3 farklı günde planlı çalışma kaydı oluştur.',
      category: 'İstikrar',
      unlocked: activeDays >= 3,
      progressText: `${Math.min(3, activeDays)} / 3 gün`,
    },
  ];
}

export function generateWeeklyStudyPlan(progress: StudentProgress, subjects: Subject[] = ALL_SUBJECTS): WeeklyPlanDay[] {
  const days = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
  const topicStats = computeTopicStats(progress, subjects.filter((s) => s.category === 'zorunlu'));

  const prioritized = [
    ...topicStats.filter((t) => t.needsReview).sort((a, b) => a.accuracyPercent - b.accuracyPercent),
    ...topicStats.filter((t) => !t.completed && !t.needsReview),
    ...topicStats.filter((t) => t.completed && !t.needsReview),
  ];

  return days.map((day, i) => {
    if (i === 6) {
      return {
        day,
        focusSubject: 'Genel Tekrar & Deneme',
        focusTopic:
          progress.wrongQuestionIds.length > 0
            ? `Yanlış Soru Tekrarı (${progress.wrongQuestionIds.length} soru)`
            : 'Karma 9. Sınıf Mini Deneme Sınavı',
        durationMin: 40,
        questionTarget: 20,
        reason: 'Haftalık pekiştirme ve eksik kazanım kapatma',
      };
    }
    const item = prioritized[i % Math.max(1, prioritized.length)];
    if (!item) {
      return {
        day,
        focusSubject: 'Matematik',
        focusTopic: 'Temel Tekrar',
        durationMin: 40,
        questionTarget: 15,
        reason: 'Genel hazırlık',
      };
    }
    return {
      day,
      focusSubject: item.subjectName,
      focusTopic: item.topicName,
      topicId: item.topicId,
      subjectId: item.subjectId,
      durationMin: item.needsReview ? 50 : 40,
      questionTarget: item.needsReview ? 20 : 15,
      reason: item.needsReview
        ? `Eksik alan (%${item.accuracyPercent} başarı — tekrar önerilir)`
        : item.completed
          ? 'Pekiştirme tekrarı'
          : 'Sıradaki tamamlanmamış müfredat konusu',
    };
  });
}

export function toCsv(headers: string[], rows: (string | number)[][]): string {
  const escape = (cell: string | number) => {
    const str = String(cell ?? '');
    if (/[",\n\r;]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  return '\uFEFF' + [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
}
