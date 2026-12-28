-- ==============================================================================
-- FairTest: Serverless WebRTC & Client-Side AI Proctored Exam Platform Schema
-- Optimized for Supabase (PostgreSQL 15+)
-- Realtime: Ephemeral WebRTC Signaling via Supabase Realtime Broadcast (0 DB writes)
-- Presence: Active Candidate Tracking via Supabase Realtime Presence
-- Storage: Violation snapshots bucket 'fairtest-evidence'
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Exams Table
CREATE TABLE IF NOT EXISTS exams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  instructions TEXT,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  passing_score INTEGER NOT NULL DEFAULT 60,
  shuffle_questions BOOLEAN NOT NULL DEFAULT false,
  shuffle_options BOOLEAN NOT NULL DEFAULT false,
  sample_pool_size INTEGER, -- Optional: pick N random questions from bank
  is_published BOOLEAN NOT NULL DEFAULT true,
  proctoring_config JSONB NOT NULL DEFAULT '{
    "preset_name": "Standard",
    "require_webcam": true,
    "require_microphone": true,
    "require_entire_screen": true,
    "block_multiple_monitors": true,
    "enforce_fullscreen": true,
    "fullscreen_exit_action": "pause_until_restored",
    "detect_tab_switch": true,
    "detect_split_screen": true,
    "detect_devtools_sidebars": true,
    "disable_right_click": true,
    "disable_copy_paste": true,
    "disable_shortcuts": true,
    "enable_object_detection": true,
    "prohibited_objects": ["cell phone", "book", "multiple_persons"],
    "confidence_threshold": 0.70,
    "enable_face_check": true,
    "no_face_timeout_seconds": 8,
    "auto_capture_snapshot": true,
    "max_violations": 3,
    "grace_period_seconds": 5
  }'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Questions Table (Polymorphic JSONB schema)
CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  order_index INTEGER NOT NULL DEFAULT 0,
  type TEXT NOT NULL CHECK (type IN ('single_choice', 'multiple_select', 'true_false', 'fill_blank', 'essay', 'code')),
  question_text TEXT NOT NULL,
  media_url TEXT,
  points NUMERIC NOT NULL DEFAULT 1.0,
  has_negative_marking BOOLEAN NOT NULL DEFAULT false,
  negative_points NUMERIC NOT NULL DEFAULT 0.0,
  explanation TEXT,

  -- MCQ / MSQ / True-False options: array of {id, text, is_correct}
  options JSONB DEFAULT '[]'::jsonb,
  scoring_mode TEXT DEFAULT 'all_or_nothing' CHECK (scoring_mode IN ('all_or_nothing', 'partial')),

  -- Fill in the blank
  case_sensitive BOOLEAN DEFAULT false,
  accepted_answers JSONB DEFAULT '[]'::jsonb,

  -- Essay / Descriptive
  min_words INTEGER,
  max_words INTEGER,
  rubrics TEXT,

  -- Code Snippet / Programming
  code_language TEXT DEFAULT 'javascript',
  boilerplate TEXT,
  test_notes TEXT,

  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_questions_exam_id ON questions(exam_id);
CREATE INDEX IF NOT EXISTS idx_questions_order ON questions(exam_id, order_index);

-- 3. Attempts Table (Candidate test-taking sessions)
CREATE TABLE IF NOT EXISTS attempts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  student_name TEXT NOT NULL,
  student_email TEXT NOT NULL,
  student_avatar TEXT,
  start_time TIMESTAMPTZ NOT NULL DEFAULT now(),
  end_time TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'submitted', 'terminated', 'flagged')),
  current_question_index INTEGER NOT NULL DEFAULT 0,
  total_score NUMERIC DEFAULT 0.0,
  max_score NUMERIC DEFAULT 0.0,
  seed TEXT NOT NULL, -- Deterministic seed for candidate PRNG shuffle
  shuffled_question_ids JSONB DEFAULT '[]'::jsonb,
  violation_count INTEGER NOT NULL DEFAULT 0,
  is_flagged BOOLEAN NOT NULL DEFAULT false,
  flagged_reason TEXT,
  last_heartbeat TIMESTAMPTZ NOT NULL DEFAULT now(),
  client_metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_attempts_exam_id ON attempts(exam_id);
CREATE INDEX IF NOT EXISTS idx_attempts_status ON attempts(status);
CREATE INDEX IF NOT EXISTS idx_attempts_seed ON attempts(seed);

-- 4. Candidate Answers Table
CREATE TABLE IF NOT EXISTS answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  attempt_id UUID NOT NULL REFERENCES attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  student_answer JSONB,
  is_correct BOOLEAN,
  points_awarded NUMERIC DEFAULT 0.0,
  manual_feedback TEXT,
  answered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT uq_attempt_question UNIQUE (attempt_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_answers_attempt_id ON answers(attempt_id);

-- 5. Violation Logs Table (Audit trail with JPEG snapshots)
CREATE TABLE IF NOT EXISTS violation_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  attempt_id UUID NOT NULL REFERENCES attempts(id) ON DELETE CASCADE,
  exam_id UUID NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
  student_name TEXT NOT NULL,
  violation_type TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  reason TEXT NOT NULL,
  snapshot_url TEXT, -- JPEG base64 or Supabase Storage link
  metadata JSONB DEFAULT '{}'::jsonb,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_violations_attempt_id ON violation_logs(attempt_id);
CREATE INDEX IF NOT EXISTS idx_violations_exam_id ON violation_logs(exam_id);
CREATE INDEX IF NOT EXISTS idx_violations_timestamp ON violation_logs(timestamp DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE violation_logs ENABLE ROW LEVEL SECURITY;

-- Allow public read access to published exams and their questions
CREATE POLICY "Public read published exams" ON exams FOR SELECT USING (is_published = true);
CREATE POLICY "Public full manage exams" ON exams FOR ALL USING (true);
CREATE POLICY "Public access questions" ON questions FOR ALL USING (true);
CREATE POLICY "Public access attempts" ON attempts FOR ALL USING (true);
CREATE POLICY "Public access answers" ON answers FOR ALL USING (true);
CREATE POLICY "Public access violations" ON violation_logs FOR ALL USING (true);

-- Enable Supabase Realtime for ephemerality
-- Note: WebRTC ICE/SDP messages travel through Realtime Broadcast (channel: 'exam-proctor-[id]')
-- without ever writing to disk, maintaining 0-cost and high speed.
-- Add tables to realtime publication for live updates on dashboard:
ALTER PUBLICATION supabase_realtime ADD TABLE attempts;
ALTER PUBLICATION supabase_realtime ADD TABLE violation_logs;
