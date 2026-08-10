import type {
  Candidate,
  ChatMessage,
  FeedbackReport,
  InterviewConfig,
  QuestionEvaluation,
} from '@/types';
import { CURRICULUM_TOPICS, getCompletedDays, getTopicForDay } from './curriculum';
import type { Curriculum } from '@/types';
import type { CurriculumTopic } from '@/lib/curriculum';

interface QuestionBankEntry {
  topic: CurriculumTopic;
  day: number;
  questions: { easy: string[]; medium: string[]; hard: string[] };
}

const QUESTION_BANK: QuestionBankEntry[] = [
  {
    topic: 'RAG',
    day: 10,
    questions: {
      easy: [
        'Can you walk me through what RAG is and why it is useful for building an AI chatbot?',
      ],
      medium: [
        'In your RAG pipeline, how did you decide between using a vector database lookup versus a SQL query? Walk me through your routing logic.',
        'What happens when the retrieval step returns irrelevant or low-quality results? How does your system handle that?',
      ],
      hard: [
        'Imagine your RAG chatbot starts hallucinating answers that are not in the retrieved context. How would you diagnose and fix that? Walk me through your debugging approach.',
      ],
    },
  },
  {
    topic: 'Vector Databases',
    day: 8,
    questions: {
      easy: [
        'What is a vector database and what role does it play in your chatbot project?',
      ],
      medium: [
        'You mentioned using ChromaDB and Pinecone. How did you decide which one to use, and what trade-offs did you consider?',
        'How did you handle chunking your knowledge base documents before generating embeddings? What chunk size did you choose and why?',
      ],
      hard: [
        'If your vector database has 10 million vectors and retrieval latency becomes unacceptable, what strategies would you use to improve performance?',
      ],
    },
  },
  {
    topic: 'Prompt Engineering',
    day: 12,
    questions: {
      easy: [
        'What is prompt engineering and why does it matter for an AI chatbot?',
      ],
      medium: [
        'You explored zero-shot, few-shot, and chain-of-thought prompting. Which approach worked best for your healthcare chatbot and why?',
        'How did you design your system prompt to ensure the chatbot only answers from retrieved context and does not hallucinate?',
      ],
      hard: [
        'If a user tries to jailbreak your chatbot with a prompt injection attack, what guardrails would you put in place? How do you detect and prevent it?',
      ],
    },
  },
  {
    topic: 'Agentic AI',
    day: 22,
    questions: {
      easy: [
        'What is an AI agent and how is it different from a simple RAG chatbot?',
      ],
      medium: [
        'You built a multi-agent system using CrewAI or LangGraph. Walk me through how your router agent decides which specialist agent to delegate to.',
        'When would you choose a multi-agent architecture over a single-agent approach? What are the trade-offs?',
      ],
      hard: [
        'In your multi-agent system, how do you handle a scenario where one agent fails or returns a bad result? What is your error handling and retry strategy?',
      ],
    },
  },
  {
    topic: 'MCP',
    day: 23,
    questions: {
      easy: [
        'What is the Model Context Protocol and what problem does it solve?',
      ],
      medium: [
        'Walk me through how you built an MCP server that exposes your chatbot tools. How does a client discover and call those tools?',
        'How does MCP compare to traditional function calling? What are the advantages of using MCP for tool integration?',
      ],
      hard: [
        'If you needed to expose 50 different tools through MCP, how would you organize and manage them to avoid overwhelming the LLM context window?',
      ],
    },
  },
  {
    topic: 'AI Deployment',
    day: 28,
    questions: {
      easy: [
        'How did you containerize your chatbot for deployment? What goes into your Docker setup?',
      ],
      medium: [
        'Walk me through your Kubernetes deployment. How do you handle health checks, scaling, and environment configuration?',
        'What monitoring and observability tools did you integrate? How do you track failures and latency in production?',
      ],
      hard: [
        'Your chatbot goes down in production at 3am. Walk me through your incident response process from alert to resolution.',
      ],
    },
  },
  {
    topic: 'Production AI Systems',
    day: 20,
    questions: {
      easy: [
        'How did you manage conversation memory across multiple user sessions in your chatbot?',
      ],
      medium: [
        'You implemented streaming responses. How does that work technically, and why is it important for user experience?',
        'How do you manage token limits while preserving important conversation context? Walk me through your summarization strategy.',
      ],
      hard: [
        'Your chatbot needs to handle 1000 concurrent users with sub-2-second response times. How would you architect the system to meet that requirement?',
      ],
    },
  },
];

interface InterviewContext {
  candidate: Candidate;
  config: InterviewConfig;
  curriculum: Curriculum;
  messages: ChatMessage[];
  currentQuestionIndex: number;
  askedQuestions: string[];
  coveredTopics: Set<CurriculumTopic>;
  coveredDays: Set<number>;
  evaluations: QuestionEvaluation[];
}

function pickQuestionsForCandidate(
  candidate: Candidate,
  config: InterviewConfig,
): { topic: CurriculumTopic; day: number; difficulty: 'easy' | 'medium' | 'hard'; question: string }[] {
  const completedDays = getCompletedDays(candidate);
  const difficultyKey = config.difficulty.toLowerCase() as 'easy' | 'medium' | 'hard';

  let pool = QUESTION_BANK.filter((q) =>
    config.focusAreas.includes(q.topic),
  );

  if (config.mode === 'Deep Dive') {
    pool = pool.slice(0, 2);
  }

  const selected: { topic: CurriculumTopic; day: number; difficulty: 'easy' | 'medium' | 'hard'; question: string }[] = [];
  const usedIndices = new Set<number>();

  for (let i = 0; i < config.numQuestions; i++) {
    const available = pool.filter((_, idx) => !usedIndices.has(idx));
    if (available.length === 0) {
      break;
    }
    const poolIdx = pool.findIndex((_, idx) => !usedIndices.has(idx));
    usedIndices.add(poolIdx);
    const entry = pool[poolIdx];

    let question: string | undefined;
    if (i === 0) {
      question = entry.questions.easy[0];
    } else if (difficultyKey === 'hard' && entry.questions.hard[0]) {
      question = entry.questions.hard[0];
    } else if (difficultyKey === 'easy' && entry.questions.easy[0]) {
      question = entry.questions.easy[0];
    } else {
      question = entry.questions.medium[0] || entry.questions.easy[0];
    }

    if (question) {
      selected.push({ topic: entry.topic, day: entry.day, difficulty: difficultyKey, question });
    }
  }

  while (selected.length < config.numQuestions) {
    const entry = pool[selected.length % pool.length] || pool[0];
    if (entry) {
      const q = entry.questions.medium[0] || entry.questions.easy[0];
      if (q) {
        selected.push({ topic: entry.topic, day: entry.day, difficulty: difficultyKey, question: q });
      } else {
        break;
      }
    } else {
      break;
    }
  }

  return selected.slice(0, config.numQuestions);
}

export function generateInterviewQuestions(
  candidate: Candidate,
  config: InterviewConfig,
  curriculum: Curriculum,
): { topic: CurriculumTopic; day: number; question: string }[] {
  return pickQuestionsForCandidate(candidate, config).map((q) => ({
    topic: q.topic,
    day: q.day,
    question: q.question,
  }));
}

function generateFollowUp(
  answer: string,
  topic: CurriculumTopic,
  questionNumber: number,
  totalQuestions: number,
): string | null {
  const answerLength = answer.trim().length;
  if (questionNumber >= totalQuestions) return null;

  if (answerLength < 50) {
    return `Could you elaborate a bit more on that? I'd love to hear more detail about your experience with ${topic}.`;
  }
  if (answerLength < 150) {
    return `That's a good start. Can you give me a concrete example from your project where you applied this?`;
  }
  if (answer.toLowerCase().includes('because') || answer.toLowerCase().includes('trade')) {
    return `Interesting. What was the alternative you considered, and why did you go with this approach instead?`;
  }
  return null;
}

function evaluateAnswer(
  answer: string,
  topic: CurriculumTopic,
  difficulty: string,
): { score: number; feedback: string } {
  const len = answer.trim().length;
  let baseScore = 50;
  if (len > 200) baseScore += 15;
  if (len > 400) baseScore += 10;
  if (len < 50) baseScore -= 20;

  const keywords: Record<CurriculumTopic, string[]> = {
    'RAG': ['retrieval', 'context', 'embedding', 'vector', 'chunk', 'grounding', 'hallucination'],
    'Vector Databases': ['chroma', 'pinecone', 'index', 'similarity', 'cosine', 'embedding', 'metadata'],
    'Prompt Engineering': ['prompt', 'system', 'few-shot', 'zero-shot', 'chain', 'template', 'instruction'],
    'Agentic AI': ['agent', 'tool', 'react', 'reasoning', 'delegate', 'orchestrate', 'autonomous'],
    'MCP': ['mcp', 'protocol', 'server', 'client', 'tool', 'standardize', 'context'],
    'AI Deployment': ['docker', 'kubernetes', 'container', 'deploy', 'health', 'scale', 'monitor'],
    'Production AI Systems': ['streaming', 'memory', 'session', 'token', 'latency', 'cache', 'concurrent'],
  };

  const lower = answer.toLowerCase();
  const matched = (keywords[topic] || []).filter((k) => lower.includes(k));
  baseScore += matched.length * 5;

  if (difficulty === 'hard') baseScore -= 5;
  if (difficulty === 'easy') baseScore += 5;

  baseScore = Math.max(20, Math.min(95, baseScore));

  let feedback: string;
  if (baseScore >= 80) {
    feedback = `Strong answer. You demonstrated a solid understanding of ${topic} and backed it up with practical detail.`;
  } else if (baseScore >= 60) {
    feedback = `Good answer. You have a working understanding of ${topic}, but there's room to go deeper on the underlying mechanics.`;
  } else {
    feedback = `Your answer covers the basics of ${topic}, but I'd recommend revisiting the core concepts and adding more technical depth.`;
  }

  return { score: baseScore, feedback };
}

export function generateFeedbackReport(
  candidate: Candidate,
  config: InterviewConfig,
  messages: ChatMessage[],
  curriculum: Curriculum,
): FeedbackReport {
  const aiMessages = messages.filter((m) => m.role === 'ai' && m.questionNumber);
  const userMessages = messages.filter((m) => m.role === 'user');

  const questionEvaluations: QuestionEvaluation[] = [];
  const dayScoreMap: Record<number, { total: number; count: number; title: string; topic: string }> = {};

  aiMessages.forEach((aiMsg, idx) => {
    const userAnswer = userMessages[idx]?.content || '';
    const topic = (aiMsg.topic as CurriculumTopic) || 'RAG';
    const day = getDayForTopic(topic);
    const { score, feedback } = evaluateAnswer(userAnswer, topic, config.difficulty);

    const followUp = idx < aiMessages.length - 1 ? aiMessages[idx + 1]?.content : undefined;

    questionEvaluations.push({
      questionNumber: aiMsg.questionNumber!,
      question: aiMsg.content,
      topic,
      answer: userAnswer,
      score,
      feedback,
      followUpTriggered: followUp && followUp !== aiMsg.content ? followUp : undefined,
    });

    if (!dayScoreMap[day]) {
      const curDay = curriculum.days.find((d) => d.day === day);
      dayScoreMap[day] = { total: 0, count: 0, title: curDay?.title || `Day ${day}`, topic };
    }
    dayScoreMap[day].total += score;
    dayScoreMap[day].count += 1;
  });

  const dayScores = Object.entries(dayScoreMap).map(([day, data]) => ({
    day: Number(day),
    title: data.title,
    topic: data.topic,
    score: Math.round(data.total / data.count),
  }));

  const overallScore = questionEvaluations.length > 0
    ? Math.round(questionEvaluations.reduce((sum, q) => sum + q.score, 0) / questionEvaluations.length)
    : 0;

  const grade = overallScore >= 85 ? 'Exceptional Candidate'
    : overallScore >= 75 ? 'Strong Candidate'
    : overallScore >= 60 ? 'Promising Candidate'
    : 'Needs Improvement';

  const summary = `${candidate.member.name} demonstrated ${overallScore >= 75 ? 'strong' : overallScore >= 60 ? 'adequate' : 'developing'} knowledge across the ${questionEvaluations.length} questions covering ${dayScores.length} curriculum areas. ${overallScore >= 75 ? 'The candidate showed particular strength in applying theoretical concepts to practical scenarios.' : 'The candidate would benefit from additional hands-on practice with the core concepts.'}`;

  const improvements: { topic: string; suggestion: string; revisitDay: number }[] = [];
  const strengths: string[] = [];

  dayScores.forEach((ds) => {
    if (ds.score < 60) {
      improvements.push({
        topic: ds.topic,
        suggestion: `Deepen your understanding of ${ds.topic}. Focus on practical implementation details and real-world trade-offs.`,
        revisitDay: ds.day,
      });
    } else if (ds.score >= 80) {
      strengths.push(ds.topic);
    }
  });

  if (improvements.length === 0) {
    const weakest = dayScores.sort((a, b) => a.score - b.score)[0];
    if (weakest) {
      improvements.push({
        topic: weakest.topic,
        suggestion: `Continue strengthening your knowledge of ${weakest.topic}. Practice explaining concepts to others to solidify understanding.`,
        revisitDay: weakest.day,
      });
    }
  }

  if (strengths.length === 0) {
    const strongest = dayScores.sort((a, b) => b.score - a.score)[0];
    if (strongest) strengths.push(strongest.topic);
  }

  return {
    candidateId: candidate.member.id,
    candidateName: candidate.member.name,
    date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
    overallScore,
    grade,
    summary,
    dayScores,
    questionEvaluations,
    improvements,
    strengths,
  };
}

function getDayForTopic(topic: CurriculumTopic): number {
  const entry = QUESTION_BANK.find((q) => q.topic === topic);
  return entry?.day || 10;
}

export { generateFollowUp };
