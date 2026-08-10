/*
# Create Interview Agent Database Schema

## Overview
Creates the full database schema for the AI Interview Agent app — a single-tenant
application with no sign-in screen. All data is intentionally shared/public, so
policies allow anon + authenticated CRUD on every table.

## New Tables

1. **candidates** — People who can be interviewed.
   - `id` (text, primary key — e.g. "CAND-001")
   - `name` (text, not null)
   - `job_role` (text, not null)
   - `years_experience` (integer, not null, default 0)
   - `education` (text, not null)
   - `status` (text, not null, default 'COMPLETED')
   - `commit_days` (integer, not null, default 0)
   - `missions_completed` (integer, not null, default 0)
   - `missions_first_try` (integer, not null, default 0)
   - `created_at` (timestamptz, default now())

2. **missions** — Individual curriculum missions (tasks) per candidate.
   - `id` (uuid, primary key)
   - `candidate_id` (text, FK → candidates.id ON DELETE CASCADE)
   - `day` (integer, not null)
   - `title` (text, not null)
   - `passed` (boolean, default null — null means skipped)
   - `attempts` (integer, default null)
   - `skipped` (boolean, default false)

3. **interviews** — An interview session for a candidate.
   - `id` (uuid, primary key)
   - `candidate_id` (text, FK → candidates.id ON DELETE CASCADE)
   - `difficulty` (text, default 'Medium')
   - `focus_areas` (text[], default '{}')
   - `num_questions` (integer, default 10)
   - `mode` (text, default 'Comprehensive')
   - `time_limit` (text, default 'No Limit')
   - `use_timer` (boolean, default false)
   - `status` (text, default 'in_progress') — in_progress | completed
   - `created_at` (timestamptz, default now())
   - `completed_at` (timestamptz, nullable)

4. **interview_messages** — Chat messages within an interview.
   - `id` (uuid, primary key)
   - `interview_id` (uuid, FK → interviews.id ON DELETE CASCADE)
   - `role` (text, not null) — 'ai' | 'user'
   - `content` (text, not null)
   - `question_number` (integer, nullable)
   - `topic` (text, nullable)
   - `created_at` (timestamptz, default now())

5. **feedback_reports** — Generated feedback for a completed interview.
   - `id` (uuid, primary key)
   - `interview_id` (uuid, FK → interviews.id ON DELETE CASCADE)
   - `candidate_id` (text, FK → candidates.id ON DELETE CASCADE)
   - `candidate_name` (text, not null)
   - `overall_score` (numeric, not null)
   - `grade` (text, not null)
   - `summary` (text, not null)
   - `day_scores` (jsonb, not null) — array of {day, title, topic, score}
   - `question_evaluations` (jsonb, not null) — array of evaluation objects
   - `improvements` (jsonb, not null) — array of {topic, suggestion, revisitDay}
   - `strengths` (text[], not null)
   - `report_date` (text, not null)
   - `created_at` (timestamptz, default now())

## Security
- RLS enabled on all tables.
- All tables allow anon + authenticated full CRUD (single-tenant, no auth, intentionally public data).

## Indexes
- `missions` on `candidate_id`
- `interviews` on `candidate_id`
- `interview_messages` on `interview_id`
- `feedback_reports` on `interview_id`
*/

-- Candidates
CREATE TABLE IF NOT EXISTS candidates (
  id text PRIMARY KEY,
  name text NOT NULL,
  job_role text NOT NULL,
  years_experience integer NOT NULL DEFAULT 0,
  education text NOT NULL,
  status text NOT NULL DEFAULT 'COMPLETED',
  commit_days integer NOT NULL DEFAULT 0,
  missions_completed integer NOT NULL DEFAULT 0,
  missions_first_try integer NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE candidates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_candidates" ON candidates;
CREATE POLICY "anon_select_candidates" ON candidates FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_candidates" ON candidates;
CREATE POLICY "anon_insert_candidates" ON candidates FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_candidates" ON candidates;
CREATE POLICY "anon_update_candidates" ON candidates FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_candidates" ON candidates;
CREATE POLICY "anon_delete_candidates" ON candidates FOR DELETE
  TO anon, authenticated USING (true);

-- Missions
CREATE TABLE IF NOT EXISTS missions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id text NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  day integer NOT NULL,
  title text NOT NULL,
  passed boolean DEFAULT null,
  attempts integer DEFAULT null,
  skipped boolean DEFAULT false
);

CREATE INDEX IF NOT EXISTS idx_missions_candidate_id ON missions(candidate_id);

ALTER TABLE missions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_missions" ON missions;
CREATE POLICY "anon_select_missions" ON missions FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_missions" ON missions;
CREATE POLICY "anon_insert_missions" ON missions FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_missions" ON missions;
CREATE POLICY "anon_update_missions" ON missions FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_missions" ON missions;
CREATE POLICY "anon_delete_missions" ON missions FOR DELETE
  TO anon, authenticated USING (true);

-- Interviews
CREATE TABLE IF NOT EXISTS interviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id text NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  difficulty text NOT NULL DEFAULT 'Medium',
  focus_areas text[] NOT NULL DEFAULT '{}',
  num_questions integer NOT NULL DEFAULT 10,
  mode text NOT NULL DEFAULT 'Comprehensive',
  time_limit text NOT NULL DEFAULT 'No Limit',
  use_timer boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'in_progress',
  created_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

CREATE INDEX IF NOT EXISTS idx_interviews_candidate_id ON interviews(candidate_id);

ALTER TABLE interviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_interviews" ON interviews;
CREATE POLICY "anon_select_interviews" ON interviews FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_interviews" ON interviews;
CREATE POLICY "anon_insert_interviews" ON interviews FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_interviews" ON interviews;
CREATE POLICY "anon_update_interviews" ON interviews FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_interviews" ON interviews;
CREATE POLICY "anon_delete_interviews" ON interviews FOR DELETE
  TO anon, authenticated USING (true);

-- Interview Messages
CREATE TABLE IF NOT EXISTS interview_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id uuid NOT NULL REFERENCES interviews(id) ON DELETE CASCADE,
  role text NOT NULL,
  content text NOT NULL,
  question_number integer,
  topic text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_interview_messages_interview_id ON interview_messages(interview_id);

ALTER TABLE interview_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_interview_messages" ON interview_messages;
CREATE POLICY "anon_select_interview_messages" ON interview_messages FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_interview_messages" ON interview_messages;
CREATE POLICY "anon_insert_interview_messages" ON interview_messages FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_interview_messages" ON interview_messages;
CREATE POLICY "anon_update_interview_messages" ON interview_messages FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_interview_messages" ON interview_messages;
CREATE POLICY "anon_delete_interview_messages" ON interview_messages FOR DELETE
  TO anon, authenticated USING (true);

-- Feedback Reports
CREATE TABLE IF NOT EXISTS feedback_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  interview_id uuid NOT NULL REFERENCES interviews(id) ON DELETE CASCADE,
  candidate_id text NOT NULL REFERENCES candidates(id) ON DELETE CASCADE,
  candidate_name text NOT NULL,
  overall_score numeric NOT NULL,
  grade text NOT NULL,
  summary text NOT NULL,
  day_scores jsonb NOT NULL,
  question_evaluations jsonb NOT NULL,
  improvements jsonb NOT NULL,
  strengths text[] NOT NULL,
  report_date text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_feedback_reports_interview_id ON feedback_reports(interview_id);
CREATE INDEX IF NOT EXISTS idx_feedback_reports_candidate_id ON feedback_reports(candidate_id);

ALTER TABLE feedback_reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_feedback_reports" ON feedback_reports;
CREATE POLICY "anon_select_feedback_reports" ON feedback_reports FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_feedback_reports" ON feedback_reports;
CREATE POLICY "anon_insert_feedback_reports" ON feedback_reports FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_feedback_reports" ON feedback_reports;
CREATE POLICY "anon_update_feedback_reports" ON feedback_reports FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_feedback_reports" ON feedback_reports;
CREATE POLICY "anon_delete_feedback_reports" ON feedback_reports FOR DELETE
  TO anon, authenticated USING (true);
