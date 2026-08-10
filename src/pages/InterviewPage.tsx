import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Bot, CheckCircle2, LoaderCircle, Send, Sparkles, UserRound } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { evaluateAnswer, getAssignedQuestions, getInterviewSession } from '@/lib/interviewData';
import type { AiFeedback, ConversationEntry, InterviewQuestion, InterviewSession } from '@/types/interview';

export default function InterviewPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [messages, setMessages] = useState<ConversationEntry[]>([]);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!sessionId) return;
    (async () => {
      try {
        const current = await getInterviewSession(sessionId);
        const assignedIds = current.assigned_questions.sort((a, b) => a.order - b.order).map((item) => item.id);
        const [questionRows, history] = await Promise.all([
          getAssignedQuestions(assignedIds),
          supabase.from('conversation_history').select('*').eq('session_id', sessionId).order('timestamp', { ascending: true }),
        ]);
        if (history.error) throw history.error;
        setSession(current); setQuestions(questionRows); setMessages((history.data ?? []) as ConversationEntry[]);
        if (!history.data?.length && questionRows[0]) {
          const first = `Let's begin. ${questionRows[0].question_text}`;
          const { data: opening, error: openingError } = await supabase.from('conversation_history').insert({ session_id: sessionId, role: 'ai', message: first, question_id: questionRows[0].id }).select('*').maybeSingle();
          if (openingError) throw openingError;
          if (opening) setMessages([opening as ConversationEntry]);
        }
        if (current.status === 'pending') {
          const { error: updateError } = await supabase.from('interview_sessions').update({ status: 'in_progress', started_at: new Date().toISOString() }).eq('id', sessionId);
          if (updateError) throw updateError;
        }
      } catch (err) { setError(err instanceof Error ? err.message : 'Unable to load this interview.'); }
      finally { setLoading(false); }
    })();
  }, [sessionId]);

  const answeredCount = messages.filter((message) => message.role === 'candidate').length;
  const currentQuestion = questions[answeredCount];
  const latestFeedback = [...messages].reverse().find((message) => message.role === 'candidate' && message.ai_feedback)?.ai_feedback;
  const progress = questions.length ? Math.min(100, (answeredCount / questions.length) * 100) : 0;

  async function finishInterview(feedbacks: AiFeedback[]) {
    if (!session || !sessionId) return;
    const weakTopics = Array.from(new Set(feedbacks.filter((item) => item.score < 65).map((item, index) => questions[index]?.topic).filter(Boolean)));
    const resources = weakTopics.map((topic) => ({ title: `${topic} guided review`, url: `https://www.google.com/search?q=${encodeURIComponent(`${topic} technical interview guide`)}`, type: 'study guide' }));
    const overallScore = feedbacks.length ? Math.round(feedbacks.reduce((total, item) => total + item.score, 0) / feedbacks.length) : 0;
    await supabase.from('interview_sessions').update({ status: 'completed', completed_at: new Date().toISOString() }).eq('id', sessionId);
    const { error: recommendationError } = await supabase.from('recommendations').insert({ candidate_id: session.candidate_id, session_id: sessionId, weak_topics: weakTopics, suggested_resources: resources, overall_score: overallScore });
    if (recommendationError) throw recommendationError;
    navigate(`/results/${sessionId}`);
  }

  async function submitAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!sessionId || !currentQuestion || !answer.trim()) return;
    setSending(true); setError('');
    try {
      const feedback = evaluateAnswer(answer, currentQuestion);
      const { data: candidateMessage, error: messageError } = await supabase.from('conversation_history').insert({ session_id: sessionId, role: 'candidate', message: answer.trim(), question_id: currentQuestion.id, ai_feedback: feedback }).select('*').maybeSingle();
      if (messageError) throw messageError;
      if (candidateMessage) setMessages((current) => [...current, candidateMessage as ConversationEntry]);
      const nextQuestion = questions[answeredCount + 1];
      const aiMessage = nextQuestion ? `Good work. ${feedback.feedback} Next question: ${nextQuestion.question_text}` : `Interview complete. ${feedback.feedback}`;
      const { data: responseMessage, error: responseError } = await supabase.from('conversation_history').insert({ session_id: sessionId, role: 'ai', message: aiMessage, question_id: nextQuestion?.id ?? currentQuestion.id }).select('*').maybeSingle();
      if (responseError) throw responseError;
      if (responseMessage) setMessages((current) => [...current, responseMessage as ConversationEntry]);
      setAnswer('');
      if (!nextQuestion) {
        const previousFeedbacks = messages.filter((message) => message.role === 'candidate' && message.ai_feedback).map((message) => message.ai_feedback as AiFeedback);
        await finishInterview([...previousFeedbacks, feedback]);
      }
    } catch (err) { setError(err instanceof Error ? err.message : 'Your answer could not be saved.'); }
    finally { setSending(false); }
  }

  const visibleMessages = useMemo(() => messages, [messages]);
  if (loading) return <LoadingScreen />;
  if (error && !session) return <ErrorScreen message={error} />;
  return <main className="min-h-screen bg-[#07111d] text-slate-100"><header className="border-b border-slate-800 bg-slate-950/60"><div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-5"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-cyan-400 text-slate-950"><Sparkles size={18} /></span><span className="font-semibold">SkillSignal interview</span></div><div className="text-right text-sm"><p className="text-slate-400">Progress</p><p className="font-semibold text-cyan-300">{Math.min(answeredCount + 1, questions.length)} of {questions.length}</p></div></div><div className="mx-auto h-1 max-w-4xl bg-slate-800"><motion.div className="h-full bg-cyan-400" animate={{ width: `${progress}%` }} /></div></header><div className="mx-auto max-w-3xl px-6 py-8"><div className="mb-7 flex items-center justify-between text-sm text-slate-400"><span>Take your time and explain your reasoning.</span><span>{currentQuestion?.topic ?? 'Complete'}</span></div><div className="space-y-5 pb-36"><AnimatePresence initial={false}>{visibleMessages.map((message) => <motion.div key={message.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${message.role === 'candidate' ? 'justify-end' : ''}`}><div className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${message.role === 'candidate' ? 'order-2 bg-slate-700 text-slate-300' : 'bg-cyan-400 text-slate-950'}`}>{message.role === 'candidate' ? <UserRound size={17} /> : <Bot size={17} />}</div><div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-7 ${message.role === 'candidate' ? 'order-1 bg-slate-800 text-slate-100' : 'bg-slate-900 text-slate-300'}`}><p>{message.message}</p>{message.ai_feedback && <FeedbackCard feedback={message.ai_feedback} />}</div></motion.div>)}</AnimatePresence>{latestFeedback && answeredCount < questions.length && <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/5 p-4 text-sm text-slate-300">Your last answer was scored <span className="font-semibold text-cyan-300">{latestFeedback.score}%</span>. Add examples and explain trade-offs when you can.</div>}</div>{currentQuestion && <form onSubmit={submitAnswer} className="fixed inset-x-0 bottom-0 border-t border-slate-800 bg-[#07111d]/95 px-6 py-4 backdrop-blur"><div className="mx-auto flex max-w-3xl gap-3"><textarea required value={answer} onChange={(e) => setAnswer(e.target.value)} rows={2} placeholder="Write your answer..." className="min-w-0 flex-1 resize-none rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-sm text-white outline-none focus:border-cyan-400" /><button disabled={sending} className="self-end rounded-xl bg-cyan-400 p-3.5 text-slate-950 transition hover:bg-cyan-300 disabled:opacity-50">{sending ? <LoaderCircle className="animate-spin" size={20} /> : <Send size={20} />}</button></div>{error && <p className="mx-auto mt-2 max-w-3xl text-sm text-rose-300">{error}</p>}</form>}</div></main>;
}

function FeedbackCard({ feedback }: { feedback: AiFeedback }) { return <div className="mt-4 border-t border-slate-700 pt-3"><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-cyan-300"><CheckCircle2 size={14} /> {feedback.result} · {feedback.score}%</div><p className="mt-2 text-sm text-slate-400">{feedback.feedback}</p>{feedback.missingKeywords.length > 0 && <p className="mt-2 text-xs text-slate-500">Explore: {feedback.missingKeywords.join(', ')}</p>}</div>; }
function LoadingScreen() { return <div className="grid min-h-screen place-items-center bg-[#07111d] text-cyan-300"><LoaderCircle className="animate-spin" /></div>; }
function ErrorScreen({ message }: { message: string }) { return <div className="grid min-h-screen place-items-center bg-[#07111d] px-6 text-center text-rose-200"><p>{message}</p></div>; }
