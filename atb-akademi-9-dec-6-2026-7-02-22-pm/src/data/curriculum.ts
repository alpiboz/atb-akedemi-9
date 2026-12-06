import type { MasterTableRow, Subject, Topic, Unit } from '../types/curriculum';
import { STEM_SUBJECTS } from './subjectsPart1';
import { HUMANITIES_AND_OTHER_SUBJECTS } from './subjectsPart2';

export const ALL_SUBJECTS: Subject[] = [...STEM_SUBJECTS, ...HUMANITIES_AND_OTHER_SUBJECTS];

export const MANDATORY_SUBJECTS: Subject[] = ALL_SUBJECTS.filter((s) => s.category === 'zorunlu');
export const ELECTIVE_SUBJECTS: Subject[] = ALL_SUBJECTS.filter((s) => s.category === 'secmeli');

export interface TopicContext {
  subject: Subject;
  unit: Unit;
  topic: Topic;
}

export function getAllTopics(subjects: Subject[] = ALL_SUBJECTS): TopicContext[] {
  const result: TopicContext[] = [];
  for (const subject of subjects) {
    for (const unit of subject.units) {
      for (const topic of unit.topics) {
        result.push({ subject, unit, topic });
      }
    }
  }
  return result;
}

export function findSubject(subjectId: string, subjects: Subject[] = ALL_SUBJECTS): Subject | undefined {
  return subjects.find((s) => s.id === subjectId);
}

export function findTopicContext(topicId: string, subjects: Subject[] = ALL_SUBJECTS): TopicContext | undefined {
  for (const subject of subjects) {
    for (const unit of subject.units) {
      const topic = unit.topics.find((t) => t.id === topicId);
      if (topic) {
        return { subject, unit, topic };
      }
    }
  }
  return undefined;
}

export function getMandatoryWeeklyHours(subjects: Subject[] = ALL_SUBJECTS): number {
  return subjects
    .filter((s) => s.category === 'zorunlu')
    .reduce((sum, s) => sum + s.weeklyHours, 0);
}

export function buildMasterCurriculumTable(
  questionCountsByTopic: Record<string, number>,
  subjects: Subject[] = ALL_SUBJECTS
): MasterTableRow[] {
  const rows: MasterTableRow[] = [];
  for (const subject of subjects) {
    for (const unit of subject.units) {
      for (const topic of unit.topics) {
        rows.push({
          id: `${subject.id}:${unit.id}:${topic.id}`,
          subjectId: subject.id,
          subject: subject.name,
          category: subject.category,
          weeklyHours: subject.weeklyHours,
          unitId: unit.id,
          unit: `${unit.order}. ${unit.kindLabel}: ${unit.title}`,
          topicId: topic.id,
          topic: topic.title,
          subtopics: topic.subtopics.join(' · '),
          outcomeCode: topic.outcomeCode,
          outcome: topic.outcomeText,
          source: topic.source,
          verificationStatus: topic.verificationStatus,
          questionCount: questionCountsByTopic[topic.id] ?? 30,
        });
      }
    }
  }
  return rows;
}
