import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import type {
  Candidate,
  Curriculum,
  InterviewConfig,
  ChatMessage,
  FeedbackReport,
} from '@/types';
import curriculumData from '@/data/curriculum.json';
import { CURRICULUM_TOPICS, getCompletedDays, getTopicForDay } from '@/lib/curriculum';
import { supabase, type DbCandidate, type DbMission } from '@/lib/supabase';

interface AppState {
  candidates: Candidate[];
  curriculum: Curriculum;
  loading: boolean;
  error: string | null;
  selectedCandidate: Candidate | null;
  selectCandidate: (c: Candidate | null) => void;
  interviewConfig: InterviewConfig;
  setInterviewConfig: (c: Partial<InterviewConfig>) => void;
  messages: ChatMessage[];
  setMessages: (m: ChatMessage[]) => void;
  addMessage: (m: ChatMessage) => void;
  feedback: FeedbackReport | null;
  setFeedback: (f: FeedbackReport | null) => void;
  resetInterview: () => void;
  getDefaultFocusAreas: () => string[];
}

const defaultConfig: InterviewConfig = {
  difficulty: 'Medium',
  focusAreas: [],
  numQuestions: 10,
  mode: 'Comprehensive',
  timeLimit: 'No Limit',
  useTimer: false,
};

const AppContext = createContext<AppState | null>(null);

function mapCandidate(row: DbCandidate, missions: DbMission[]): Candidate {
  return {
    member: {
      id: row.id,
      name: row.name,
      jobRole: row.job_role,
      yearsExperience: row.years_experience,
      education: row.education,
      status: row.status,
    },
    missions: missions.map((m) => ({
      day: m.day,
      title: m.title,
      passed: m.passed ?? undefined,
      attempts: m.attempts ?? undefined,
      skipped: m.skipped || undefined,
    })),
    signals: {
      commitDays: row.commit_days,
      missionsCompleted: row.missions_completed,
      missionsFirstTry: row.missions_first_try,
    },
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const curriculum = curriculumData as Curriculum;

  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [interviewConfig, setInterviewConfigState] = useState<InterviewConfig>(defaultConfig);
  const [messages, setMessagesState] = useState<ChatMessage[]>([]);
  const [feedback, setFeedbackState] = useState<FeedbackReport | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const { data: candRows, error: candErr } = await supabase
          .from('candidates')
          .select('*')
          .order('id');
        if (candErr) throw candErr;
        if (!candRows) return;

        const { data: missRows, error: missErr } = await supabase
          .from('missions')
          .select('*')
          .order('candidate_id, day');
        if (missErr) throw missErr;

        const missionsByCandidate: Record<string, DbMission[]> = {};
        (missRows || []).forEach((m: DbMission) => {
          if (!missionsByCandidate[m.candidate_id]) missionsByCandidate[m.candidate_id] = [];
          missionsByCandidate[m.candidate_id].push(m);
        });

        const mapped = (candRows as DbCandidate[]).map((c) =>
          mapCandidate(c, missionsByCandidate[c.id] || []),
        );
        setCandidates(mapped);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load candidates');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const selectCandidate = useCallback((c: Candidate | null) => {
    setSelectedCandidate(c);
  }, []);

  const setInterviewConfig = useCallback((c: Partial<InterviewConfig>) => {
    setInterviewConfigState((prev) => ({ ...prev, ...c }));
  }, []);

  const setMessages = useCallback((m: ChatMessage[]) => {
    setMessagesState(m);
  }, []);

  const addMessage = useCallback((m: ChatMessage) => {
    setMessagesState((prev) => [...prev, m]);
  }, []);

  const setFeedback = useCallback((f: FeedbackReport | null) => {
    setFeedbackState(f);
  }, []);

  const resetInterview = useCallback(() => {
    setMessagesState([]);
    setFeedbackState(null);
    setInterviewConfigState(defaultConfig);
  }, []);

  const getDefaultFocusAreas = useCallback(() => {
    if (!selectedCandidate) return [...CURRICULUM_TOPICS];
    const completed = getCompletedDays(selectedCandidate);
    const topics = new Set<string>();
    completed.forEach((day) => {
      const t = getTopicForDay(day);
      if (t) topics.add(t);
    });
    return Array.from(topics);
  }, [selectedCandidate]);

  return (
    <AppContext.Provider
      value={{
        candidates,
        curriculum,
        loading,
        error,
        selectedCandidate,
        selectCandidate,
        interviewConfig,
        setInterviewConfig,
        messages,
        setMessages,
        addMessage,
        feedback,
        setFeedback,
        resetInterview,
        getDefaultFocusAreas,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
