export interface CandidateMember {
  id: string;
  name: string;
  jobRole: string;
  yearsExperience: number;
  education: string;
  status: string;
}

export interface Mission {
  day: number;
  title: string;
  passed?: boolean;
  attempts?: number;
  skipped?: boolean;
}

export interface CandidateSignals {
  commitDays: number;
  missionsCompleted: number;
  missionsFirstTry: number;
}

export interface Candidate {
  member: CandidateMember;
  missions: Mission[];
  signals: CandidateSignals;
}

export interface CurriculumDay {
  day: number;
  title: string;
  type: string;
  tools: string[];
  objectives: string[];
}

export interface CurriculumModule {
  n: number;
  title: string;
  days: number[];
}

export interface Curriculum {
  cohort: string;
  modules: CurriculumModule[];
  days: CurriculumDay[];
}

export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type InterviewMode = 'Comprehensive' | 'Deep Dive';
export type TimeLimit = '15 min' | '30 min' | 'No Limit';

export interface InterviewConfig {
  difficulty: Difficulty;
  focusAreas: string[];
  numQuestions: number;
  mode: InterviewMode;
  timeLimit: TimeLimit;
  useTimer: boolean;
}

export type MessageRole = 'ai' | 'user';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  questionNumber?: number;
  topic?: string;
  timestamp: number;
}

export interface QuestionEvaluation {
  questionNumber: number;
  question: string;
  topic: string;
  answer: string;
  score: number;
  feedback: string;
  followUpTriggered?: string;
}

export interface FeedbackReport {
  candidateId: string;
  candidateName: string;
  date: string;
  overallScore: number;
  grade: string;
  summary: string;
  dayScores: { day: number; title: string; topic: string; score: number }[];
  questionEvaluations: QuestionEvaluation[];
  improvements: { topic: string; suggestion: string; revisitDay: number }[];
  strengths: string[];
}
