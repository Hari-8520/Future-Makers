import type { Candidate, Curriculum, CurriculumDay } from '@/types';

export const CURRICULUM_TOPICS = [
  'RAG',
  'Vector Databases',
  'Prompt Engineering',
  'Agentic AI',
  'MCP',
  'AI Deployment',
  'Production AI Systems',
] as const;

export type CurriculumTopic = (typeof CURRICULUM_TOPICS)[number];

const DAY_TO_TOPIC: Record<number, CurriculumTopic> = {
  7: 'RAG',
  8: 'Vector Databases',
  9: 'Vector Databases',
  10: 'RAG',
  11: 'RAG',
  12: 'Prompt Engineering',
  13: 'Prompt Engineering',
  14: 'Prompt Engineering',
  15: 'Prompt Engineering',
  16: 'Production AI Systems',
  17: 'Production AI Systems',
  18: 'Production AI Systems',
  19: 'Production AI Systems',
  20: 'Production AI Systems',
  21: 'Agentic AI',
  22: 'Agentic AI',
  23: 'MCP',
  24: 'Agentic AI',
  25: 'AI Deployment',
  26: 'AI Deployment',
  27: 'AI Deployment',
  28: 'AI Deployment',
  29: 'Production AI Systems',
  30: 'Production AI Systems',
  31: 'Production AI Systems',
};

export function getTopicForDay(day: number): CurriculumTopic | undefined {
  return DAY_TO_TOPIC[day];
}

export function getCompletedDays(candidate: Candidate): number[] {
  return candidate.missions
    .filter((m) => m.passed)
    .map((m) => m.day)
    .sort((a, b) => a - b);
}

export function getSkippedDays(candidate: Candidate): number[] {
  return candidate.missions
    .filter((m) => m.skipped)
    .map((m) => m.day)
    .sort((a, b) => a - b);
}

export function getTopicsForCandidate(candidate: Candidate): CurriculumTopic[] {
  const completed = getCompletedDays(candidate);
  const topics = new Set<CurriculumTopic>();
  completed.forEach((day) => {
    const t = getTopicForDay(day);
    if (t) topics.add(t);
  });
  return Array.from(topics);
}

export function getCurriculumDay(
  curriculum: Curriculum,
  day: number,
): CurriculumDay | undefined {
  return curriculum.days.find((d) => d.day === day);
}

export function getReadinessScore(candidate: Candidate): number {
  const completed = getCompletedDays(candidate).length;
  const firstTry = candidate.signals.missionsFirstTry;
  const totalMissions = candidate.missions.length;
  const passRate = totalMissions > 0 ? completed / totalMissions : 0;
  const firstTryRate = completed > 0 ? firstTry / completed : 0;
  return Math.round(passRate * 60 + firstTryRate * 40);
}

export function getCoverageByTopic(
  candidate: Candidate,
): { topic: string; coverage: number }[] {
  const completed = getCompletedDays(candidate);
  const topicDays: Record<string, number[]> = {};
  CURRICULUM_TOPICS.forEach((t) => (topicDays[t] = []));
  completed.forEach((day) => {
    const t = getTopicForDay(day);
    if (t) topicDays[t].push(day);
  });
  const allDaysForTopic: Record<string, number[]> = {};
  Object.entries(DAY_TO_TOPIC).forEach(([day, topic]) => {
    if (!allDaysForTopic[topic]) allDaysForTopic[topic] = [];
    allDaysForTopic[topic].push(Number(day));
  });
  return CURRICULUM_TOPICS.map((topic) => {
    const total = allDaysForTopic[topic]?.length || 1;
    const done = topicDays[topic].length;
    return { topic, coverage: Math.round((done / total) * 100) };
  });
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}
