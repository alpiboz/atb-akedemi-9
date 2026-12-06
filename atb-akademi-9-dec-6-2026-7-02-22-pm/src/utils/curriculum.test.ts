import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_SUBJECTS,
  ELECTIVE_SUBJECTS,
  MANDATORY_SUBJECTS,
  buildMasterCurriculumTable,
  getAllTopics,
  getMandatoryWeeklyHours,
} from '../data/curriculum';
import { getQuestionBank, getQuestionCountsByTopic } from '../data/questionBank';

test('Anadolu Lisesi 9. sınıf zorunlu ders saatleri 32 saattir (+1 rehberlik +7 seçmeli = 40)', () => {
  const hours = getMandatoryWeeklyHours(ALL_SUBJECTS);
  assert.equal(hours, 32, `Beklenen 32 ortak ders saati, bulunan: ${hours}`);
  assert.ok(MANDATORY_SUBJECTS.length >= 12, 'En az 12 zorunlu ders bulunmalı');
  assert.ok(ELECTIVE_SUBJECTS.length >= 4, 'Seçmeli dersler ayrı bölümde bulunmalı');
});

test('Temel 9 zorunlu dersin tamamı Türkiye Yüzyılı Maarif Modeli yapısıyla mevcuttur', () => {
  const ids = new Set(MANDATORY_SUBJECTS.map((s) => s.id));
  for (const required of [
    'matematik',
    'fizik',
    'kimya',
    'biyoloji',
    'edebiyat',
    'tarih',
    'cografya',
    'ingilizce',
    'dkab',
    'saglik',
    'beden',
    'sanat',
  ]) {
    assert.ok(ids.has(required), `Eksik zorunlu ders: ${required}`);
  }
});

test('Her konu zorunlu 18 eğitim içeriği bileşenine sahiptir', () => {
  const topics = getAllTopics(ALL_SUBJECTS);
  assert.ok(topics.length >= 20);
  for (const { topic } of topics) {
    assert.ok(topic.title.length > 2);
    assert.ok(topic.curriculumPlace.length > 2);
    assert.ok(topic.objectives.length >= 1);
    assert.ok(topic.intro.length > 10);
    assert.ok(topic.prerequisites.length >= 1);
    assert.ok(topic.detailedExplanation.length >= 1);
    assert.ok(topic.stepByStep.length >= 1);
    assert.ok(topic.dailyLifeExamples.length >= 1);
    assert.ok(topic.visualSummary.length > 5);
    assert.ok(topic.diagramNodes.length >= 2);
    assert.ok(topic.solvedExamples.length >= 1);
    assert.ok(topic.commonMistakes.length >= 1);
    assert.ok(topic.summary.length >= 1);
    assert.ok(topic.keyFacts.length >= 1);
    assert.ok(topic.checkQuestions.length >= 1);
    assert.ok(topic.outcomeCode.length >= 5);
    assert.ok(topic.outcomeText.length >= 10);
  }
});

test('Soru bankası her konu için en az 30 benzersiz, çözümlü ve doğrulanmış soru üretir', () => {
  const bank = getQuestionBank();
  const counts = getQuestionCountsByTopic(bank);
  const topics = getAllTopics(ALL_SUBJECTS);

  const ids = new Set<string>();
  for (const q of bank) {
    assert.ok(!ids.has(q.id), `Tekrarlayan soru ID: ${q.id}`);
    ids.add(q.id);
    assert.ok(q.stem.trim().length > 5, `Boş soru kökü: ${q.id}`);
    assert.ok(q.correctAnswer.trim().length > 0, `Boş doğru cevap: ${q.id}`);
    assert.ok(q.detailedSolution.trim().length > 5, `Boş çözüm: ${q.id}`);
    assert.ok(q.misconceptionFeedback.trim().length > 5, `Boş hata geri bildirimi: ${q.id}`);
    if (q.options && q.options.length > 0) {
      assert.ok(
        q.options.includes(q.correctAnswer),
        `Doğru cevap seçeneklerde yok (${q.id}): ${q.correctAnswer}`
      );
    }
  }

  for (const { topic } of topics) {
    const c = counts[topic.id] ?? 0;
    assert.ok(c >= 30, `Konu ${topic.id} için en az 30 soru olmalı, bulunan: ${c}`);
  }

  const allTypes = new Set(bank.map((q) => q.type));
  assert.ok(allTypes.size >= 8, `En az 8 farklı soru türü bulunmalı, bulunan: ${allTypes.size}`);

  const table = buildMasterCurriculumTable(counts, ALL_SUBJECTS);
  assert.equal(table.length, topics.length);
});
