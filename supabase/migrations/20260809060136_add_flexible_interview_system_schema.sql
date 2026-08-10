/*
# Add flexible technical interview system

## Overview
Adds the document-friendly interview system requested for randomized technical
interviews. Existing candidate records are preserved; because the current app
already uses text IDs such as CAND-001, each candidate receives a new UUID
`candidate_uuid` for the new interview tables.

## New tables
- `courses`: course catalog used by questions and candidates.
- `questions`: reusable question pool with topics, difficulty, expected keywords,
  and flexible JSONB metadata.
- `interview_sessions`: one randomized question assignment per candidate.
- `conversation_history`: complete AI/candidate transcript with JSONB feedback.
- `recommendations`: post-interview scores and learning resources in JSONB.

## Existing table changes
- `candidates.email` added for onboarding.
- `candidates.course_id` added as an optional course relationship.
- `candidates.candidate_uuid` added as a unique UUID bridge for new tables.

## Security
- RLS is enabled on every new table and the changed candidate table.
- This app has no sign-in screen, so anon and authenticated roles receive
  separate CRUD policies for intentionally shared demo data.

## Important notes
1. No existing rows are deleted or rewritten.
2. The UUID bridge preserves compatibility with the current seeded candidate IDs.
3. JSONB fields support adding metadata, scoring rubrics, hints, and resources
   without changing the schema.
*/

CREATE TABLE IF NOT EXISTS courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE candidates ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS course_id uuid REFERENCES courses(id) ON DELETE SET NULL;
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS candidate_uuid uuid DEFAULT gen_random_uuid();
CREATE UNIQUE INDEX IF NOT EXISTS idx_candidates_candidate_uuid ON candidates(candidate_uuid);
CREATE INDEX IF NOT EXISTS idx_candidates_course_id ON candidates(course_id);

CREATE TABLE IF NOT EXISTS questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid REFERENCES courses(id) ON DELETE CASCADE,
  topic text NOT NULL,
  difficulty text NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  question_text text NOT NULL,
  expected_keywords text[] NOT NULL DEFAULT '{}',
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_questions_course_topic ON questions(course_id, topic);
CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty);

CREATE TABLE IF NOT EXISTS interview_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id uuid NOT NULL REFERENCES candidates(candidate_uuid) ON DELETE CASCADE,
  course_id uuid REFERENCES courses(id) ON DELETE SET NULL,
  assigned_questions jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_sessions_candidate ON interview_sessions(candidate_id);
CREATE INDEX IF NOT EXISTS idx_sessions_status ON interview_sessions(status);

CREATE TABLE IF NOT EXISTS conversation_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES interview_sessions(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('ai', 'candidate')),
  message text NOT NULL,
  question_id uuid REFERENCES questions(id) ON DELETE SET NULL,
  "timestamp" timestamptz NOT NULL DEFAULT now(),
  ai_feedback jsonb
);

CREATE INDEX IF NOT EXISTS idx_conversation_session_time ON conversation_history(session_id, "timestamp");

CREATE TABLE IF NOT EXISTS recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  candidate_id uuid NOT NULL REFERENCES candidates(candidate_uuid) ON DELETE CASCADE,
  session_id uuid NOT NULL REFERENCES interview_sessions(id) ON DELETE CASCADE,
  weak_topics text[] NOT NULL DEFAULT '{}',
  suggested_resources jsonb NOT NULL DEFAULT '[]'::jsonb,
  overall_score numeric NOT NULL DEFAULT 0,
  generated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_recommendations_candidate ON recommendations(candidate_id);
CREATE INDEX IF NOT EXISTS idx_recommendations_session ON recommendations(session_id);

ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE candidates ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE interview_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE recommendations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_courses" ON courses;
CREATE POLICY "anon_select_courses" ON courses FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_courses" ON courses;
CREATE POLICY "anon_insert_courses" ON courses FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_courses" ON courses;
CREATE POLICY "anon_update_courses" ON courses FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_courses" ON courses;
CREATE POLICY "anon_delete_courses" ON courses FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_candidates_v2" ON candidates;
CREATE POLICY "anon_select_candidates_v2" ON candidates FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_candidates_v2" ON candidates;
CREATE POLICY "anon_insert_candidates_v2" ON candidates FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_candidates_v2" ON candidates;
CREATE POLICY "anon_update_candidates_v2" ON candidates FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_candidates_v2" ON candidates;
CREATE POLICY "anon_delete_candidates_v2" ON candidates FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_questions" ON questions;
CREATE POLICY "anon_select_questions" ON questions FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_questions" ON questions;
CREATE POLICY "anon_insert_questions" ON questions FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_questions" ON questions;
CREATE POLICY "anon_update_questions" ON questions FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_questions" ON questions;
CREATE POLICY "anon_delete_questions" ON questions FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_sessions" ON interview_sessions;
CREATE POLICY "anon_select_sessions" ON interview_sessions FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_sessions" ON interview_sessions;
CREATE POLICY "anon_insert_sessions" ON interview_sessions FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_sessions" ON interview_sessions;
CREATE POLICY "anon_update_sessions" ON interview_sessions FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_sessions" ON interview_sessions;
CREATE POLICY "anon_delete_sessions" ON interview_sessions FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_conversation" ON conversation_history;
CREATE POLICY "anon_select_conversation" ON conversation_history FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_conversation" ON conversation_history;
CREATE POLICY "anon_insert_conversation" ON conversation_history FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_conversation" ON conversation_history;
CREATE POLICY "anon_update_conversation" ON conversation_history FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_conversation" ON conversation_history;
CREATE POLICY "anon_delete_conversation" ON conversation_history FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_recommendations" ON recommendations;
CREATE POLICY "anon_select_recommendations" ON recommendations FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_recommendations" ON recommendations;
CREATE POLICY "anon_insert_recommendations" ON recommendations FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_recommendations" ON recommendations;
CREATE POLICY "anon_update_recommendations" ON recommendations FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_recommendations" ON recommendations;
CREATE POLICY "anon_delete_recommendations" ON recommendations FOR DELETE TO anon, authenticated USING (true);
