export type Course = {
  id: string;
  name: string;
  slug: string;
  description: string;
};

export type InterviewQuestion = {
  id: string;
  course_id: string;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question_text: string;
  expected_keywords: string[];
  metadata: Record<string, unknown>;
};

export type AssignedQuestion = {
  id: string;
  order: number;
  topic: string;
};

export type InterviewSession = {
  id: string;
  candidate_id: string;
  course_id: string | null;
  assigned_questions: AssignedQuestion[];
  status: 'pending' | 'in_progress' | 'completed';
  started_at: string | null;
  completed_at: string | null;
};

export type ConversationEntry = {
  id: string;
  session_id: string;
  role: 'ai' | 'candidate';
  message: string;
  question_id: string | null;
  timestamp: string;
  ai_feedback: AiFeedback | null;
};

export type AiFeedback = {
  result: 'correct' | 'partially correct' | 'incorrect';
  score: number;
  feedback: string;
  keywordsMatched: string[];
  missingKeywords: string[];
  explanation: string;
};

export type Recommendation = {
  id: string;
  weak_topics: string[];
  suggested_resources: { title: string; url: string; type: string }[];
  overall_score: number;
};
