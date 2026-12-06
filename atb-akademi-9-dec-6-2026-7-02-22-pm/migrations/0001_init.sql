-- ATB AKADEMİ 9 — Cloudflare D1 (SQLite) Veri Tabanı Şeması (MADE BY ATB)
-- Uygulama: npx wrangler d1 migrations apply atb-akademi-9-db --remote

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  school_type TEXT NOT NULL DEFAULT 'Anadolu Lisesi',
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS student_progress (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  progress_json TEXT NOT NULL,
  xp INTEGER NOT NULL DEFAULT 0,
  completed_topics_count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS custom_questions (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL,
  subject_name TEXT NOT NULL,
  unit_id TEXT NOT NULL,
  unit_name TEXT NOT NULL,
  topic_id TEXT NOT NULL,
  topic_name TEXT NOT NULL,
  outcome_code TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Kolay', 'Orta', 'Zor')),
  question_type TEXT NOT NULL,
  stem TEXT NOT NULL,
  options_json TEXT,
  correct_answer TEXT NOT NULL,
  detailed_solution TEXT NOT NULL,
  misconception_feedback TEXT NOT NULL,
  source TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'Doğrulandı',
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS deleted_question_ids (
  question_id TEXT PRIMARY KEY,
  deleted_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS announcements (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS system_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_questions_topic ON custom_questions(topic_id);
CREATE INDEX IF NOT EXISTS idx_questions_subject ON custom_questions(subject_id);
