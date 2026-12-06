import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyAttemptToProgress,
  buildQuizAttempt,
  computeBadges,
  computeOverallSummary,
  computeSubjectStats,
  computeTopicStats,
  createInitialProgress,
  evaluateAnswer,
  generateWeeklyStudyPlan,
  toCsv,
  toggleTopicCompletion,
} from './analytics';
import { getQuestionBank } from '../data/questionBank';
import type { Question } from '../types/curriculum';

test('evaluateAnswer tüm soru türlerini doğru değerlendirir', () => {
  const mcq: Question = {
    id: 't1',
    subjectId: 'matematik',
    subjectName: 'Matematik',
    unitId: 'mat-u1',
    unitName: 'Sayılar',
    topicId: 'mat-sayilar-uslu-koklu',
    topicName: 'Üslü ve Köklü',
    outcomeCode: 'MAT.9.1.1',
    difficulty: 'Kolay',
    type: 'Çoktan Seçmeli',
    stem: '2³ kaçtır?',
    options: ['4', '6', '8', '9', '16'],
    correctAnswer: '8',
    detailedSolution: '2·2·2 = 8',
    misconceptionFeedback: '2 ile 3 çarpılmaz.',
    source: 'Test',
    updatedAt: '2026-12-06',
    verificationStatus: 'Doğrulandı',
  };
  assert.equal(evaluateAnswer(mcq, ''), 'blank');
  assert.equal(evaluateAnswer(mcq, '8'), 'correct');
  assert.equal(evaluateAnswer(mcq, '6'), 'wrong');

  const matchQ: Question = {
    ...mcq,
    id: 't2',
    type: 'Eşleştirme',
    matchingPairs: [
      { left: 'Kütle', right: 'kg' },
      { left: 'Zaman', right: 's' },
    ],
    correctAnswer: 'Kütle=kg | Zaman=s',
  };
  assert.equal(evaluateAnswer(matchQ, 'Zaman=s | Kütle=kg'), 'correct');
  assert.equal(evaluateAnswer(matchQ, 'Kütle=s | Zaman=kg'), 'wrong');
});

test('Quiz sonucu ilerlemeyi, XP puanını, yanlış tekrar kuyruğunu ve rozetleri günceller', () => {
  const bank = getQuestionBank();
  const sample = bank.filter((q) => q.topicId === 'mat-sayilar-uslu-koklu').slice(0, 5);
  assert.equal(sample.length, 5);

  const answers: Record<string, string> = {
    [sample[0].id]: sample[0].correctAnswer,
    [sample[1].id]: sample[1].correctAnswer,
    [sample[2].id]: 'YANLIS_CEVAP_TEST',
    [sample[3].id]: 'YANLIS_CEVAP_TEST',
    [sample[4].id]: '',
  };

  const attempt = buildQuizAttempt({
    id: 'att-1',
    title: 'Üslü Sayılar Testi',
    mode: 'konu',
    subjectId: 'matematik',
    topicId: 'mat-sayilar-uslu-koklu',
    questions: sample,
    answers,
    startedAt: new Date().toISOString(),
    durationSec: 180,
  });

  assert.equal(attempt.correctCount, 2);
  assert.equal(attempt.wrongCount, 2);
  assert.equal(attempt.blankCount, 1);
  assert.equal(attempt.scorePercent, 40);
  assert.equal(attempt.xpEarned, 20);

  let progress = createInitialProgress();
  progress = applyAttemptToProgress(progress, attempt);
  assert.equal(progress.wrongQuestionIds.length, 2);
  assert.equal(progress.xp, 20);

  const topicStats = computeTopicStats(progress);
  const mathTopic = topicStats.find((t) => t.topicId === 'mat-sayilar-uslu-koklu');
  assert.ok(mathTopic?.needsReview, 'Başarısı %70 altındaki konu tekrar önerilmeli');

  // Toggle topic completion
  progress = toggleTopicCompletion(progress, 'mat-sayilar-uslu-koklu');
  assert.equal(progress.completedTopicIds.length, 1);
  assert.equal(progress.xp, 50);

  const summary = computeOverallSummary(progress);
  assert.equal(summary.completedTopics, 1);
  assert.equal(summary.totalSolved, 4);
  assert.equal(summary.accuracyPercent, 50);

  const badges = computeBadges(progress);
  assert.equal(badges.find((b) => b.id === 'first-topic')?.unlocked, true);
  assert.equal(badges.find((b) => b.id === 'first-quiz')?.unlocked, true);

  const subjectStats = computeSubjectStats(progress);
  const mathStats = subjectStats.find((s) => s.subjectId === 'matematik');
  assert.equal(mathStats?.correct, 2);

  const plan = generateWeeklyStudyPlan(progress);
  assert.equal(plan.length, 7);
  assert.equal(plan[0].topicId, 'mat-sayilar-uslu-koklu', 'Eksik konu haftalık planda ilk sıraya alınmalı');
});

test('CSV dışa aktarma Türkçe UTF-8 BOM ve tırnak kaçışını doğru uygular', () => {
  const csv = toCsv(['Ders', 'Not'], [['Matematik', 'Çok iyi, "örnek"']]);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('"Çok iyi, ""örnek"""'));
});
