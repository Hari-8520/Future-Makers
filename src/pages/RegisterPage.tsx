import { FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, LoaderCircle, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { getCourses, registerCandidateAndCreateSession } from '@/lib/interviewData';
import type { Course } from '@/types/interview';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [courseId, setCourseId] = useState('');
  const [questionCount, setQuestionCount] = useState(8);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { getCourses().then((items) => { setCourses(items); setCourseId(items[0]?.id ?? ''); }).catch((err: unknown) => setError(err instanceof Error ? err.message : 'Unable to load courses.')).finally(() => setLoading(false)); }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true); setError('');
    try { const sessionId = await registerCandidateAndCreateSession({ name, email, courseId, questionCount }); navigate(`/interview/${sessionId}`); }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to create your interview.'); setSubmitting(false); }
  }

  return <main className="min-h-screen bg-[#07111d] px-6 py-8 text-slate-100"><div className="mx-auto max-w-5xl"><Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-cyan-300"><ArrowLeft size={16} /> Back home</Link><div className="grid gap-12 py-14 lg:grid-cols-[0.8fr_1.2fr] lg:py-24"><motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}><div className="mb-6 grid h-12 w-12 place-items-center rounded-2xl bg-cyan-400 text-slate-950"><Sparkles /></div><h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">Set up your interview.</h1><p className="mt-5 max-w-md leading-7 text-slate-400">Tell us where you want to be tested. We will create a randomized question set and keep your session focused.</p><div className="mt-10 space-y-4 text-sm text-slate-400"><p className="flex gap-3"><BookOpen className="shrink-0 text-cyan-300" size={18} /> Questions are selected from your chosen course.</p><p className="flex gap-3"><Sparkles className="shrink-0 text-cyan-300" size={18} /> Every session gets a different order and subset.</p></div></motion.div><motion.form initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} onSubmit={handleSubmit} className="rounded-3xl border border-slate-700 bg-slate-900/70 p-6 shadow-2xl shadow-cyan-950/20 sm:p-8"><div className="space-y-6"><label className="block"><span className="mb-2 block text-sm font-medium text-slate-300">Your name</span><input required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400" placeholder="Alex Morgan" /></label><label className="block"><span className="mb-2 block text-sm font-medium text-slate-300">Email address</span><input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400" placeholder="alex@example.com" /></label><label className="block"><span className="mb-2 block text-sm font-medium text-slate-300">Course</span><select required disabled={loading} value={courseId} onChange={(e) => setCourseId(e.target.value)} className="w-full rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-white outline-none focus:border-cyan-400"><option value="">Select a course</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.name}</option>)}</select></label><label className="block"><div className="mb-2 flex justify-between text-sm font-medium text-slate-300"><span>Questions</span><span className="text-cyan-300">{questionCount}</span></div><input type="range" min="5" max="10" value={questionCount} onChange={(e) => setQuestionCount(Number(e.target.value))} className="w-full accent-cyan-400" /></label>{error && <p className="rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-sm text-rose-200">{error}</p>}<button disabled={submitting || loading || !courseId} className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-5 py-3.5 font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-50">{submitting ? <LoaderCircle className="animate-spin" size={18} /> : null}{submitting ? 'Preparing your interview' : 'Create interview'}{!submitting && <ArrowRight size={18} />}</button></div></motion.form></div></div></main>;
}
