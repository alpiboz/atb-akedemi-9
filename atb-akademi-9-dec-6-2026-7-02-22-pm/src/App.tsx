import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { ActiveRoute, Question, QuizAttempt, StudentProgress } from './types/curriculum';
import {
  ALL_SUBJECTS,
  ELECTIVE_SUBJECTS,
  MANDATORY_SUBJECTS,
  buildMasterCurriculumTable,
  findSubject,
  findTopicContext,
} from './data/curriculum';
import { getQuestionBank, getQuestionCountsByTopic } from './data/questionBank';
import {
  applyAttemptToProgress,
  createInitialProgress,
  getTodayIso,
  toggleTopicCompletion,
} from './utils/analytics';
import { Layout } from './components/Layout';
import { HomeView } from './components/HomeView';
import { CoursesCatalogView, SubjectView, TopicView } from './components/SubjectAndTopicView';
import { CurriculumMasterView } from './components/CurriculumMasterView';
import { TestCenterView, type QuizLaunchPreset } from './components/TestCenterView';
import { AiTutorView } from './components/AiTutorView';
import {
  DashboardView,
  ReportsView,
  type StudentSessionInfo,
} from './components/DashboardAndReportsView';
import { AdminView, CloudflareArchitectureView } from './components/AdminAndCloudflareView';

const PROGRESS_STORAGE_KEY = 'atb_akademi_9_progress_v1';
const THEME_STORAGE_KEY = 'atb_akademi_9_theme_v1';

interface ContentOverrides {
  customQuestions: Question[];
  deletedQuestionIds: string[];
  announcements: { id: string; title: string; body: string; updatedAt: string }[];
  settings: { academicYear: string; maintenanceBanner: string };
}

function loadLocalProgress(): StudentProgress {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<StudentProgress>;
    const base = createInitialProgress();
    return {
      ...base,
      ...parsed,
      completedTopicIds: Array.isArray(parsed.completedTopicIds) ? parsed.completedTopicIds : [],
      wrongQuestionIds: Array.isArray(parsed.wrongQuestionIds) ? parsed.wrongQuestionIds : [],
      bookmarkedTopicIds: Array.isArray(parsed.bookmarkedTopicIds) ? parsed.bookmarkedTopicIds : [],
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      dailyLogs: Array.isArray(parsed.dailyLogs) && parsed.dailyLogs.length > 0 ? parsed.dailyLogs : base.dailyLogs,
    };
  } catch {
    return createInitialProgress();
  }
}

function parseInitialRoute(): ActiveRoute {
  try {
    const params = new URLSearchParams(window.location.search);
    const r = params.get('route') as ActiveRoute | null;
    const allowed: ActiveRoute[] = [
      'home',
      'courses',
      'subject',
      'topic',
      'curriculum',
      'tests',
      'tutor',
      'dashboard',
      'reports',
      'admin',
      'cloudflare',
    ];
    if (r && allowed.includes(r)) return r;
  } catch {
    // ignore URL parse issues
  }
  return 'home';
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<ActiveRoute>(parseInitialRoute);
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(ALL_SUBJECTS[0].id);
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    ALL_SUBJECTS[0].units[0].topics[0].id
  );
  const [quizPreset, setQuizPreset] = useState<QuizLaunchPreset | null>(null);
  const [tutorContext, setTutorContext] = useState<{ subjectId?: string; topicId?: string }>({});

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [progress, setProgress] = useState<StudentProgress>(loadLocalProgress);

  // Auth tokens are held strictly in React memory (never persisted in localStorage/sessionStorage)
  const [studentToken, setStudentToken] = useState<string | null>(null);
  const [studentSession, setStudentSession] = useState<StudentSessionInfo | null>(null);
  const [syncStatus, setSyncStatus] = useState<string>('');

  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string>('');

  const [overrides, setOverrides] = useState<ContentOverrides>({
    customQuestions: [],
    deletedQuestionIds: [],
    announcements: [
      {
        id: 'ann-default-tymm',
        title: '2026–2027 Türkiye Yüzyılı Maarif Modeli Güncel',
        body: 'Tüm 9. sınıf zorunlu ve seçmeli ders içerikleri güncel MEB TTKB ders çizelgesi ve öğrenme çıktılarıyla eşleştirildi.',
        updatedAt: '2026-12-06',
      },
    ],
    settings: { academicYear: '2026–2027', maintenanceBanner: '' },
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage quota error
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota error
    }
  }, [progress]);

  // Increment active study minutes quietly once per minute when tab is visible
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      const today = getTodayIso();
      setProgress((prev) => {
        const logs = [...prev.dailyLogs];
        const idx = logs.findIndex((l) => l.date === today);
        if (idx >= 0) {
          logs[idx] = { ...logs[idx], minutes: logs[idx].minutes + 1 };
        } else {
          logs.push({ date: today, minutes: 1, questionsSolved: 0, correctAnswers: 0, topicsCompleted: 0 });
        }
        return { ...prev, dailyLogs: logs.slice(-30) };
      });
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const refreshOverrides = useCallback(async () => {
    try {
      const res = await fetch('/api/content/overrides');
      if (!res.ok) return;
      const data = (await res.json()) as Partial<ContentOverrides>;
      setOverrides((prev) => ({
        customQuestions: Array.isArray(data.customQuestions) ? data.customQuestions : prev.customQuestions,
        deletedQuestionIds: Array.isArray(data.deletedQuestionIds) ? data.deletedQuestionIds : prev.deletedQuestionIds,
        announcements: Array.isArray(data.announcements) ? data.announcements : prev.announcements,
        settings: data.settings ?? prev.settings,
      }));
    } catch {
      // keep default local curriculum content offline
    }
  }, []);

  useEffect(() => {
    void refreshOverrides();
  }, [refreshOverrides]);

  const syncProgressToServer = useCallback(
    async (nextProgress: StudentProgress, tokenOverride?: string | null) => {
      const activeToken = tokenOverride ?? studentToken;
      if (!activeToken) return;
      try {
        const res = await fetch('/api/student/progress', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${activeToken}`,
          },
          body: JSON.stringify({ progress: nextProgress }),
        });
        if (res.status === 401) {
          setStudentToken(null);
          setStudentSession(null);
          setSyncStatus('');
          return;
        }
        if (res.ok) {
          setSyncStatus(`Son eşitleme: ${new Date().toLocaleTimeString('tr-TR')}`);
        }
      } catch {
        setSyncStatus('Çevrimdışı — yerel olarak kaydedildi.');
      }
    },
    [studentToken]
  );

  // Debounced cloud sync when signed in
  useEffect(() => {
    if (!studentToken) return;
    const t = window.setTimeout(() => {
      void syncProgressToServer(progress, studentToken);
    }, 1500);
    return () => window.clearTimeout(t);
  }, [progress, studentToken, syncProgressToServer]);

  const questionBank = useMemo(
    () => getQuestionBank(overrides.customQuestions, overrides.deletedQuestionIds),
    [overrides.customQuestions, overrides.deletedQuestionIds]
  );

  const questionCountsByTopic = useMemo(
    () => getQuestionCountsByTopic(questionBank),
    [questionBank]
  );

  const masterRows = useMemo(
    () => buildMasterCurriculumTable(questionCountsByTopic, ALL_SUBJECTS),
    [questionCountsByTopic]
  );

  const handleOpenSubject = (subjectId: string) => {
    setSelectedSubjectId(subjectId);
    setActiveRoute('subject');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenTopic = (topicId: string) => {
    const ctx = findTopicContext(topicId, ALL_SUBJECTS);
    if (ctx) {
      setSelectedSubjectId(ctx.subject.id);
      setSelectedTopicId(ctx.topic.id);
      setProgress((prev) => ({ ...prev, lastVisitedTopicId: ctx.topic.id }));
      setActiveRoute('topic');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLaunchQuiz = (preset: QuizLaunchPreset) => {
    setQuizPreset(preset);
    setActiveRoute('tests');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleComplete = (topicId: string) => {
    setProgress((prev) => toggleTopicCompletion(prev, topicId));
  };

  const handleToggleBookmark = (topicId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedTopicIds.includes(topicId);
      return {
        ...prev,
        bookmarkedTopicIds: exists
          ? prev.bookmarkedTopicIds.filter((id) => id !== topicId)
          : [...prev.bookmarkedTopicIds, topicId],
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleCompleteAttempt = (attempt: QuizAttempt) => {
    setProgress((prev) => applyAttemptToProgress(prev, attempt));
  };

  const currentSubject = findSubject(selectedSubjectId, ALL_SUBJECTS) ?? ALL_SUBJECTS[0];
  const currentTopicCtx =
    findTopicContext(selectedTopicId, ALL_SUBJECTS) ?? {
      subject: ALL_SUBJECTS[0],
      unit: ALL_SUBJECTS[0].units[0],
      topic: ALL_SUBJECTS[0].units[0].topics[0],
    };

  const currentTopicQuestions = useMemo(
    () => questionBank.filter((q) => q.topicId === currentTopicCtx.topic.id),
    [questionBank, currentTopicCtx.topic.id]
  );

  return (
    <Layout
      activeRoute={activeRoute}
      onNavigate={setActiveRoute}
      darkMode={darkMode}
      onToggleDarkMode={() => setDarkMode((d) => !d)}
      maintenanceBanner={overrides.settings.maintenanceBanner}
      studentName={progress.studentName}
    >
      {activeRoute === 'home' && (
        <HomeView
          mandatorySubjects={MANDATORY_SUBJECTS}
          electiveSubjects={ELECTIVE_SUBJECTS}
          totalQuestionCount={questionBank.length}
          questionCountsByTopic={questionCountsByTopic}
          progress={progress}
          announcements={overrides.announcements}
          onOpenSubject={handleOpenSubject}
          onOpenTopic={handleOpenTopic}
          onNavigate={setActiveRoute}
        />
      )}

      {activeRoute === 'courses' && (
        <CoursesCatalogView
          mandatorySubjects={MANDATORY_SUBJECTS}
          electiveSubjects={ELECTIVE_SUBJECTS}
          questionCountsByTopic={questionCountsByTopic}
          progress={progress}
          onOpenSubject={handleOpenSubject}
        />
      )}

      {activeRoute === 'subject' && (
        <SubjectView
          subject={currentSubject}
          questionCountsByTopic={questionCountsByTopic}
          progress={progress}
          onBack={() => setActiveRoute('courses')}
          onOpenTopic={handleOpenTopic}
          onStartQuiz={(params) => handleLaunchQuiz(params)}
        />
      )}

      {activeRoute === 'topic' && (
        <TopicView
          subject={currentTopicCtx.subject}
          unit={currentTopicCtx.unit}
          topic={currentTopicCtx.topic}
          topicQuestions={currentTopicQuestions}
          isCompleted={progress.completedTopicIds.includes(currentTopicCtx.topic.id)}
          isBookmarked={progress.bookmarkedTopicIds.includes(currentTopicCtx.topic.id)}
          onToggleComplete={handleToggleComplete}
          onToggleBookmark={handleToggleBookmark}
          onBackToSubject={handleOpenSubject}
          onStartTopicTest={() =>
            handleLaunchQuiz({
              mode: 'konu',
              subjectId: currentTopicCtx.subject.id,
              unitId: currentTopicCtx.unit.id,
              topicId: currentTopicCtx.topic.id,
              title: `${currentTopicCtx.topic.title} — Konu Testi`,
            })
          }
          onAskTutor={() => {
            setTutorContext({
              subjectId: currentTopicCtx.subject.id,
              topicId: currentTopicCtx.topic.id,
            });
            setActiveRoute('tutor');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {activeRoute === 'curriculum' && (
        <CurriculumMasterView
          subjects={ALL_SUBJECTS}
          rows={masterRows}
          onOpenTopic={handleOpenTopic}
        />
      )}

      {activeRoute === 'tests' && (
        <TestCenterView
          subjects={ALL_SUBJECTS}
          questionBank={questionBank}
          progress={progress}
          preset={quizPreset}
          onClearPreset={() => setQuizPreset(null)}
          onCompleteAttempt={handleCompleteAttempt}
        />
      )}

      {activeRoute === 'tutor' && (
        <AiTutorView
          subjects={ALL_SUBJECTS}
          initialSubjectId={tutorContext.subjectId}
          initialTopicId={tutorContext.topicId}
        />
      )}

      {activeRoute === 'dashboard' && (
        <DashboardView
          subjects={ALL_SUBJECTS}
          progress={progress}
          onUpdateProgress={(updater) => setProgress(updater)}
          onResetProgress={() => setProgress(createInitialProgress())}
          onOpenTopic={handleOpenTopic}
          onLaunchQuiz={handleLaunchQuiz}
          onNavigateReports={() => {
            setActiveRoute('reports');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          studentSession={studentSession}
          studentToken={studentToken}
          syncStatus={syncStatus}
          onStudentAuth={(token, user, remoteProgress) => {
            setStudentToken(token);
            setStudentSession(user);
            if (remoteProgress && typeof remoteProgress === 'object') {
              setProgress((prev) => ({
                ...prev,
                ...remoteProgress,
                studentName: user.displayName || remoteProgress.studentName || prev.studentName,
              }));
            } else {
              setProgress((prev) => ({ ...prev, studentName: user.displayName || prev.studentName }));
            }
            setSyncStatus('Oturum açıldı ve eşitlendi.');
          }}
          onStudentLogout={() => {
            setStudentToken(null);
            setStudentSession(null);
            setSyncStatus('');
          }}
          onManualSync={() => syncProgressToServer(progress)}
        />
      )}

      {activeRoute === 'reports' && (
        <ReportsView
          subjects={ALL_SUBJECTS}
          masterRows={masterRows}
          questionBank={questionBank}
          progress={progress}
        />
      )}

      {activeRoute === 'admin' && (
        <AdminView
          subjects={ALL_SUBJECTS}
          adminToken={adminToken}
          adminEmail={adminEmail}
          onAdminAuth={(token, email) => {
            setAdminToken(token);
            setAdminEmail(email);
          }}
          onAdminLogout={() => {
            setAdminToken(null);
            setAdminEmail('');
          }}
          onRefreshOverrides={refreshOverrides}
        />
      )}

      {activeRoute === 'cloudflare' && <CloudflareArchitectureView />}
    </Layout>
  );
}
