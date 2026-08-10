import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, CheckCircle2, LoaderCircle, Sparkles, Target } from 'lucide-react';
import { motion } from 'framer-motion';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { supabase } from '@/lib/supabase';
import { getAssignedQuestions, getInterviewSession } from '@/lib/interviewData';
import type { AiFeedback, ConversationEntry, InterviewQuestion, InterviewSession, Recommendation } from '@/types/interview';

export default function ResultsPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [answers, setAnswers] = useState<ConversationEntry[]>([]);
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [candidateName, setCandidateName] = useState('Candidate');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!sessionId) return;
    (async () => {
      try {
        const current = await getInterviewSession(sessionId);
        const ids = current.assigned_questions.sort((a, b) => a.order - b.order).map((item) => item.id);
        const [questionRows, history, recommendationRow, candidate] = await Promise.all([
          getAssignedQuestions(ids),
          supabase.from('conversation_history').select('*').eq('session_id', sessionId).eq('role', 'candidate').order('timestamp'),
          supabase.from('recommendations').select('*').eq('session_id', sessionId).order('generated_at', { ascending: false }).limit(1).maybeSingle(),
          supabase.from('candidates').select('name').eq('candidate_uuid', current.candidate_id).maybeSingle(),
        ]);
        if (history.error || recommendationRow.error || candidate.error) throw history.error || recommendationRow.error || candidate.error;
        setSession(current); setQuestions(questionRows); setAnswers((history.data ?? []) as ConversationEntry[]); setRecommendation(recommendationRow.data as Recommendation | null); setCandidateName(candidate.data?.name ?? 'Candidate');
      } catch (err) { setError(err instanceof Error ? err.message : 'Unable to load results.'); }
      finally { setLoading(false); }
    })();
  }, [sessionId]);

  const feedbacks = answers.map((answer) => answer.ai_feedback as AiFeedback | null).filter((item): item is AiFeedback => Boolean(item));
  const overall = recommendation?.overall_score ?? (feedbacks.length ? Math.round(feedbacks.reduce((sum, item) => sum + item.score, 0) / feedbacks.length) : 0);
  const questionChart = feedbacks.map((feedback, index) => ({ name: `Q${index + 1}`, score: feedback.score }));
  const topicChart = useMemo(() => { const map = new Map<string, number[]>(); feedbacks.forEach((feedback, index) => { const topic = questions[index]?.topic ?? 'General'; map.set(topic, [...(map.get(topic) ?? []), feedback.score]); }); return Array.from(map, ([topic, scores]) => ({ topic, score: Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) })); }, [feedbacks, questions]);
  const resultBreakdown = [{ name: 'Score', value: overall }, { name: 'Remaining', value: 100 - overall }];

  if (loading) return <div className="grid min-h-screen place-items-center bg-[#07111d] text-cyan-300"><LoaderCircle className="animate-spin" /></div>;
  if (error) return <div className="grid min-h-screen place-items-center bg-[#07111d] px-6 text-center text-rose-200">{error}</div>;
  return <main className="min-h-screen bg-[#07111d] px-6 py-8 text-slate-100"><div className="mx-auto max-w-6xl"><Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-300"><ArrowLeft size={16} /> Back home</Link><motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col justify-between gap-5 py-12 sm:flex-row sm:items-end"><div><p className="mb-3 flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-cyan-300"><Sparkles size={16} /> Interview complete</p><h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">Your technical snapshot</h1><p className="mt-3 text-slate-400">A clear readout for {candidateName}.</p></div><div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/10 px-6 py-4"><p className="text-sm text-slate-400">Overall score</p><p className="text-4xl font-semibold text-cyan-300">{overall}%</p></div></motion.header><div className="grid gap-5 lg:grid-cols-[1.3fr_0.7fr]"><section className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5 sm:p-7"><div className="mb-6 flex items-center justify-between"><div><h2 className="font-semibold text-white">Question performance</h2><p className="mt-1 text-sm text-slate-500">Scores from your randomized set</p></div><Target className="text-cyan-300" size={20} /></div><div className="h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={questionChart}><CartesianGrid stroke="#243244" vertical={false} /><XAxis dataKey="name" stroke="#718096" /><YAxis domain={[0, 100]} stroke="#718096" /><Tooltip contentStyle={{ background: '#0f1b2a', border: '1px solid #334155', borderRadius: 12 }} /><Bar dataKey="score" fill="#22d3ee" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div></section><section className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5 sm:p-7"><h2 className="font-semibold text-white">Score composition</h2><div className="relative h-64"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={resultBreakdown} innerRadius={72} outerRadius={94} dataKey="value" stroke="none"><Cell fill="#22d3ee" /><Cell fill="#1e293b" /></Pie></PieChart></ResponsiveContainer><div className="absolute inset-0 grid place-items-center"><div className="text-center"><p className="text-3xl font-semibold text-white">{overall}%</p><p className="text-xs text-slate-500">overall</p></div></div></div><div className="flex justify-center gap-5 text-xs text-slate-400"><span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-cyan-400" /> Score</span><span className="flex items-center gap-2"><i className="h-2 w-2 rounded-full bg-slate-700" /> Remaining</span></div></section></div><section className="mt-5 rounded-3xl border border-slate-800 bg-slate-900/70 p-5 sm:p-7"><h2 className="font-semibold text-white">Topic-wise performance</h2><div className="mt-5 h-80"><ResponsiveContainer width="100%" height="100%"><RadarChart data={topicChart}><PolarGrid stroke="#334155" /><PolarAngleAxis dataKey="topic" stroke="#94a3b8" tick={{ fontSize: 12 }} /><PolarRadiusAxis domain={[0, 100]} stroke="#475569" /><Radar dataKey="score" stroke="#22d3ee" fill="#22d3ee" fillOpacity={0.22} /></RadarChart></ResponsiveContainer></div></section><section className="mt-5 grid gap-5 lg:grid-cols-[0.8fr_1.2fr]"><div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5 sm:p-7"><div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-400/10 text-amber-300"><BookOpen size={19} /></div><div><h2 className="font-semibold text-white">Focus next</h2><p className="text-sm text-slate-500">Topics worth revisiting</p></div></div><div className="mt-6 flex flex-wrap gap-2">{(recommendation?.weak_topics ?? []).length ? recommendation?.weak_topics.map((topic) => <span key={topic} className="rounded-full bg-amber-400/10 px-3 py-1.5 text-sm text-amber-200">{topic}</span>) : <p className="text-sm leading-6 text-slate-400">No major weak areas detected. Keep practicing under time pressure.</p>}</div></div><div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-5 sm:p-7"><h2 className="font-semibold text-white">Recommended study resources</h2><div className="mt-5 grid gap-3 sm:grid-cols-2">{(recommendation?.suggested_resources ?? []).map((resource) => <a key={resource.title} href={resource.url} target="_blank" rel="noreferrer" className="rounded-2xl border border-slate-700 bg-slate-950/40 p-4 transition hover:border-cyan-400"><p className="font-medium text-slate-200">{resource.title}</p><p className="mt-1 text-xs uppercase tracking-wide text-slate-500">{resource.type}</p></a>)}{!recommendation?.suggested_resources?.length && <p className="text-sm text-slate-400">Your next study plan will appear here.</p>}</div></div></section><div className="mt-8 flex items-center justify-center gap-2 text-sm text-slate-500"><CheckCircle2 size={16} className="text-emerald-400" /> Your interview and recommendations are saved.</div></div></main>;
}
