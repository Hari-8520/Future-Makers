import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type DbCandidate = {
  id: string;
  name: string;
  job_role: string;
  years_experience: number;
  education: string;
  status: string;
  commit_days: number;
  missions_completed: number;
  missions_first_try: number;
};

export type DbMission = {
  id: string;
  candidate_id: string;
  day: number;
  title: string;
  passed: boolean | null;
  attempts: number | null;
  skipped: boolean;
};
