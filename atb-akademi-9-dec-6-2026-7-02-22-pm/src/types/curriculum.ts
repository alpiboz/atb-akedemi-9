export type SubjectCategory = 'zorunlu' | 'secmeli';

export type VerificationStatus = 'Doğrulandı' | 'Kısmen Doğrulandı' | 'İncelemede';

export type Difficulty = 'Kolay' | 'Orta' | 'Zor';

export type QuestionType =
  | 'Çoktan Seçmeli'
  | 'Doğru / Yanlış'
  | 'Boşluk Doldurma'
  | 'Eşleştirme'
  | 'Kısa Cevap'
  | 'Açık Uçlu'
  | 'Problem Çözme'
  | 'Grafik ve Tablo Yorumlama'
  | 'Görsel Yorumlama';

export type LabType =
  | 'math-function'
  | 'math-triangle'
  | 'physics-motion'
  | 'physics-fluid'
  | 'chemistry-atom'
  | 'chemistry-periodic'
  | 'biology-cell'
  | 'geography-climate'
  | 'history-timeline'
  | 'english-studio'
  | 'literature-poem'
  | 'religion-concepts'
  | 'none';

export interface SolvedExample {
  title: string;
  problem: string;
  steps: string[];
  answer: string;
}

export interface CheckQuestion {
  prompt: string;
  answer: string;
  hint: string;
}

export interface DiagramNode {
  label: string;
  detail: string;
  relation?: string;
}

export interface MatchingPair {
  left: string;
  right: string;
}

export interface QuestionChartPoint {
  label: string;
  value: number;
  unit?: string;
}

export interface Question {
  id: string;
  subjectId: string;
  subjectName: string;
  unitId: string;
  unitName: string;
  topicId: string;
  topicName: string;
  outcomeCode: string;
  difficulty: Difficulty;
  type: QuestionType;
  stem: string;
  options?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  matchingPairs?: MatchingPair[];
  chartData?: {
    title: string;
    xLabel: string;
    yLabel: string;
    points: QuestionChartPoint[];
  };
  visualCaption?: string;
  detailedSolution: string;
  misconceptionFeedback: string;
  source: string;
  updatedAt: string;
  verificationStatus: VerificationStatus;
}

export interface Topic {
  id: string;
  unitId: string;
  order: number;
  title: string;
  curriculumPlace: string;
  subtopics: string[];
  outcomeCode: string;
  outcomeText: string;
  objectives: string[];
  intro: string;
  prerequisites: string[];
  detailedExplanation: string[];
  stepByStep: { step: string; explanation: string }[];
  dailyLifeExamples: string[];
  visualSummary: string;
  labType: LabType;
  diagramTitle: string;
  diagramNodes: DiagramNode[];
  solvedExamples: SolvedExample[];
  commonMistakes: { mistake: string; correction: string }[];
  summary: string[];
  keyFacts: { term: string; value: string }[];
  checkQuestions: CheckQuestion[];
  source: string;
  updatedAt: string;
  verificationStatus: VerificationStatus;
  seedQuestions?: Omit<
    Question,
    'subjectId' | 'subjectName' | 'unitId' | 'unitName' | 'topicId' | 'topicName' | 'outcomeCode' | 'source' | 'updatedAt' | 'verificationStatus'
  >[];
}

export interface Unit {
  id: string;
  subjectId: string;
  order: number;
  title: string;
  kindLabel: 'Tema' | 'Ünite';
  description: string;
  recommendedWeeks: number;
  topics: Topic[];
}

export interface Subject {
  id: string;
  name: string;
  shortCode: string;
  category: SubjectCategory;
  schoolNote?: string;
  weeklyHours: number;
  accentHex: string;
  surfaceTint: string;
  description: string;
  heroImage?: string;
  units: Unit[];
  source: string;
  updatedAt: string;
  verificationStatus: VerificationStatus;
}

export interface OfficialSource {
  id: string;
  institution: string;
  title: string;
  url: string;
  scope: string;
  verifiedDate: string;
  status: VerificationStatus;
}

export interface CurriculumChangeNote {
  subject: string;
  previousStructure: string;
  newTymmStructure: string;
  keyShift: string;
  verificationStatus: VerificationStatus;
}

export interface MasterTableRow {
  id: string;
  subjectId: string;
  subject: string;
  category: SubjectCategory;
  weeklyHours: number;
  unitId: string;
  unit: string;
  topicId: string;
  topic: string;
  subtopics: string;
  outcomeCode: string;
  outcome: string;
  source: string;
  verificationStatus: VerificationStatus;
  questionCount: number;
}

export interface QuizQuestionRecord {
  questionId: string;
  topicId: string;
  subjectId: string;
  difficulty: Difficulty;
  type: QuestionType;
  userAnswer: string;
  correctAnswer: string;
  status: 'correct' | 'wrong' | 'blank';
  timeSpentSec: number;
}

export interface QuizAttempt {
  id: string;
  title: string;
  mode: 'konu' | 'unite' | 'ders' | 'karma' | 'deneme' | 'tekrar';
  subjectId?: string;
  unitId?: string;
  topicId?: string;
  startedAt: string;
  completedAt: string;
  durationSec: number;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  blankCount: number;
  scorePercent: number;
  xpEarned: number;
  records: QuizQuestionRecord[];
}

export interface DailyStudyLog {
  date: string; // YYYY-MM-DD
  minutes: number;
  questionsSolved: number;
  correctAnswers: number;
  topicsCompleted: number;
}

export interface StudentProgress {
  studentName: string;
  schoolType: 'Anadolu Lisesi' | 'Fen Lisesi' | 'Sosyal Bilimler Lisesi' | 'Anadolu İmam Hatip Lisesi' | 'MTAL';
  dailyGoalQuestions: number;
  dailyGoalMinutes: number;
  weeklyGoalTopics: number;
  xp: number;
  completedTopicIds: string[];
  wrongQuestionIds: string[]; // spaced repetition review queue
  bookmarkedTopicIds: string[];
  attempts: QuizAttempt[];
  dailyLogs: DailyStudyLog[];
  lastVisitedTopicId?: string;
  updatedAt: string;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  category: 'Başlangıç' | 'İstikrar' | 'Ustalık' | 'Keşif';
  unlocked: boolean;
  progressText: string;
}

export interface WeeklyPlanDay {
  day: string;
  focusSubject: string;
  focusTopic: string;
  topicId?: string;
  subjectId?: string;
  durationMin: number;
  questionTarget: number;
  reason: string;
}

export type ActiveRoute =
  | 'home'
  | 'courses'
  | 'subject'
  | 'topic'
  | 'curriculum'
  | 'tests'
  | 'tutor'
  | 'dashboard'
  | 'reports'
  | 'admin'
  | 'cloudflare';
