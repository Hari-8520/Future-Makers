import { supabase } from '@/lib/supabase';
import type { AiFeedback, AssignedQuestion, Course, InterviewQuestion, InterviewSession } from '@/types/interview';

export async function getCourses(): Promise<Course[]> {
  const { data, error } = await supabase.from('courses').select('id, name, slug, description').order('name');
  if (error) throw error;
  return (data ?? []) as Course[];
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export async function registerCandidateAndCreateSession(input: {
  name: string;
  email: string;
  courseId: string;
  questionCount: number;
}): Promise<string> {
  const { data: candidate, error: candidateError } = await supabase
    .from('candidates')
    .insert({
      id: `CAND-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      course_id: input.courseId,
      status: 'READY',
    })
    .select('candidate_uuid')
    .maybeSingle();
  if (candidateError) throw candidateError;
  if (!candidate?.candidate_uuid) throw new Error('Candidate registration did not return an ID.');

  const { data: questionRows, error: questionError } = await supabase
    .from('questions')
    .select('id, topic')
    .eq('course_id', input.courseId);
  if (questionError) throw questionError;
  if (!questionRows || questionRows.length < input.questionCount) {
    throw new Error('This course does not have enough interview questions yet.');
  }

  const selectedQuestions = shuffle(questionRows).slice(0, input.questionCount);
  const assignedQuestions: AssignedQuestion[] = selectedQuestions.map((question, index) => ({
    id: question.id,
    order: index,
    topic: question.topic,
  }));

  const { data: session, error: sessionError } = await supabase
    .from('interview_sessions')
    .insert({
      candidate_id: candidate.candidate_uuid,
      course_id: input.courseId,
      assigned_questions: assignedQuestions,
      status: 'pending',
    })
    .select('id')
    .maybeSingle();
  if (sessionError) throw sessionError;
  if (!session?.id) throw new Error('Interview session could not be created.');
  return session.id;
}

export async function getInterviewSession(sessionId: string): Promise<InterviewSession> {
  const { data, error } = await supabase.from('interview_sessions').select('*').eq('id', sessionId).maybeSingle();
  if (error) throw error;
  if (!data) throw new Error('Interview session not found.');
  return data as InterviewSession;
}

export async function getAssignedQuestions(ids: string[]): Promise<InterviewQuestion[]> {
  const { data, error } = await supabase.from('questions').select('*').in('id', ids);
  if (error) throw error;
  const byId = new Map((data ?? []).map((question) => [question.id, question as InterviewQuestion]));
  return ids.map((id) => byId.get(id)).filter((question): question is InterviewQuestion => Boolean(question));
}

export function evaluateAnswer(answer: string, question: InterviewQuestion): AiFeedback {
  const normalized = answer.toLowerCase();
  const keywordsMatched = question.expected_keywords.filter((keyword) => normalized.includes(keyword.toLowerCase()));
  const missingKeywords = question.expected_keywords.filter((keyword) => !keywordsMatched.includes(keyword));
  const ratio = question.expected_keywords.length ? keywordsMatched.length / question.expected_keywords.length : 0;
  const score = Math.round(Math.min(100, Math.max(15, ratio * 75 + (answer.trim().length >= 80 ? 25 : 10))));
  const result = score >= 75 ? 'correct' : score >= 45 ? 'partially correct' : 'incorrect';
  const feedback = result === 'correct'
    ? 'Strong response. You covered the core concepts expected for this question.'
    : result === 'partially correct'
      ? 'You have part of the idea. Add the missing concepts to make the answer more complete.'
      : 'This answer needs more technical detail and connection to the core concept.';
  return {
    result,
    score,
    feedback,
    keywordsMatched,
    missingKeywords,
    explanation: typeof question.metadata.rubric === 'object' ? 'Use the expected concepts as a checklist, then connect them to a practical example.' : `A strong answer should address ${question.expected_keywords.join(', ')}.`,
  };
}
