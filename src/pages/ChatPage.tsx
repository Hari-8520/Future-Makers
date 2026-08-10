import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Square, Clock, CheckCircle2, Circle, Radio } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { generateInterviewQuestions, generateFollowUp, generateFeedbackReport } from '@/lib/interviewEngine';
import { getInitials } from '@/lib/curriculum';
import type { ChatMessage } from '@/types';
import type { CurriculumTopic } from '@/lib/curriculum';
import Logo from '@/components/Logo';
import ParticleBackground from '@/components/ParticleBackground';

interface InterviewQuestion {
  topic: CurriculumTopic;
  day: number;
  question: string;
}

export default function ChatPage() {
  const { selectedCandidate, curriculum, interviewConfig, messages, setMessages, addMessage, setFeedback, resetInterview } = useApp();
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [coveredTopics, setCoveredTopics] = useState<Set<string>>(new Set());
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!selectedCandidate) {
      navigate('/dashboard');
      return;
    }

    if (initializedRef.current) return;
    initializedRef.current = true;

    const qs = generateInterviewQuestions(selectedCandidate, interviewConfig, curriculum);
    setQuestions(qs);

    if (interviewConfig.useTimer) {
      const mins = interviewConfig.timeLimit === '15 min' ? 15 : interviewConfig.timeLimit === '30 min' ? 30 : 0;
      if (mins > 0) setTimeRemaining(mins * 60);
    }

    if (qs.length > 0) {
      setTimeout(() => {
        const firstMsg: ChatMessage = {
          id: `msg-${Date.now()}`,
          role: 'ai',
          content: `Hi ${selectedCandidate.member.name.split(' ')[0]}! I'm InterviewBot. I'll be asking you ${interviewConfig.numQuestions} questions covering your curriculum topics. Let's get started.\n\n${qs[0].question}`,
          questionNumber: 1,
          topic: qs[0].topic,
          timestamp: Date.now(),
        };
        setMessages([firstMsg]);
        setCoveredTopics(new Set([qs[0].topic]));
      }, 800);
    }
  }, [selectedCandidate, curriculum, interviewConfig, setMessages, navigate]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  useEffect(() => {
    if (timeRemaining === null) return;
    if (timeRemaining <= 0) {
      handleEndInterview();
      return;
    }
    const timer = setTimeout(() => setTimeRemaining((t) => (t !== null ? t - 1 : null)), 1000);
    return () => clearTimeout(timer);
  }, [timeRemaining]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const handleSend = useCallback(() => {
    if (!input.trim() || isTyping || !selectedCandidate) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: Date.now(),
    };
    addMessage(userMsg);
    setInput('');
    setIsTyping(true);

    const nextQIndex = currentQIndex + 1;
    const isLastQuestion = nextQIndex >= questions.length;

    const followUp = generateFollowUp(input.trim(), questions[currentQIndex]?.topic || 'RAG', currentQIndex + 1, questions.length);

    setTimeout(() => {
      let aiContent: string;
      let qNum: number | undefined;
      let topic: string | undefined;

      if (followUp && !isLastQuestion) {
        aiContent = followUp;
        qNum = currentQIndex + 1;
        topic = questions[currentQIndex]?.topic;
      } else if (!isLastQuestion) {
        const nextQ = questions[nextQIndex];
        aiContent = nextQ.question;
        qNum = nextQIndex + 1;
        topic = nextQ.topic;
        setCurrentQIndex(nextQIndex);
        setCoveredTopics((prev) => new Set([...prev, nextQ.topic]));
      } else {
        aiContent = `Thank you, ${selectedCandidate.member.name.split(' ')[0]}. That concludes our interview. I'm now generating your detailed feedback report. You can view it on the feedback page.`;
        setTimeout(() => handleEndInterview(), 2000);
      }

      const aiMsg: ChatMessage = {
        id: `msg-${Date.now() + 100}`,
        role: 'ai',
        content: aiContent,
        questionNumber: qNum,
        topic,
        timestamp: Date.now(),
      };
      addMessage(aiMsg);
      setIsTyping(false);
    }, 1200 + Math.random() * 800);
  }, [input, isTyping, selectedCandidate, currentQIndex, questions, addMessage]);

  const handleEndInterview = useCallback(() => {
    if (!selectedCandidate) return;
    const report = generateFeedbackReport(selectedCandidate, interviewConfig, messages, curriculum);
    setFeedback(report);
    navigate('/feedback');
  }, [selectedCandidate, interviewConfig, messages, curriculum, setFeedback, navigate]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!selectedCandidate) return null;

  const answeredCount = messages.filter((m) => m.role === 'user').length;
  const totalQs = questions.length;

  return (
    <div className="relative min-h-screen text-white">
      <ParticleBackground density={15} />
      <div className="pt-16 h-[calc(100vh-4rem)] flex">
        {/* Left Sidebar */}
        <aside className="w-full sm:w-80 lg:w-96 shrink-0 glass border-r border-neon-blue/15 flex flex-col h-full overflow-hidden">
          {/* Candidate Info */}
          <div className="p-4 border-b border-neon-blue/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-neon-blue/30 to-neon-royal/20 flex items-center justify-center text-sm font-bold text-white shrink-0">
                {getInitials(selectedCandidate.member.name)}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">{selectedCandidate.member.name}</p>
                <p className="text-xs text-white/40 truncate">{selectedCandidate.member.jobRole}</p>
              </div>
            </div>
          </div>

          {/* Progress Tracker */}
          <div className="p-4 border-b border-neon-blue/10">
            <h3 className="text-xs font-semibold text-white/60 uppercase tracking-wider mb-3">Progress</h3>
            <div className="space-y-1.5 max-h-48 overflow-y-auto chat-scroll">
              {questions.map((q, i) => {
                const status = i < currentQIndex ? 'answered' : i === currentQIndex ? 'current' : 'upcoming';
                return (
                  <div
                    key={i}
                    className={`flex items-center gap-2 p-2 rounded-lg text-xs transition-all ${
                      status === 'current' ? 'glass-strong neon-glow-sm' : 'glass-input'
                    }`}
                  >
                    {status === 'answered' ? (
                      <CheckCircle2 size={14} className="text-neon-blue shrink-0" />
                    ) : status === 'current' ? (
                      <Radio size={14} className="text-neon-blue shrink-0 animate-pulse-blue" />
                    ) : (
                      <Circle size={14} className="text-white/20 shrink-0" />
                    )}
                    <span className={`font-mono ${status === 'upcoming' ? 'text-white/30' : 'text-white/70'}`}>
                      Q{i + 1}
                    </span>
                    <span className={`truncate ${status === 'upcoming' ? 'text-white/20' : 'text-white/50'}`}>
                      {q.topic}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Topics Covered */}
          <div className="p-4 border-b border-neon-blue/10">
            <h3 className="text-xs font-semibold text-white/60 uppercase tracking-wider mb-3">Topics Covered</h3>
            <div className="flex flex-wrap gap-1.5">
              {Array.from(new Set(questions.map((q) => q.topic))).map((topic) => {
                const covered = coveredTopics.has(topic);
                return (
                  <span
                    key={topic}
                    className={`px-2 py-1 text-[10px] rounded border transition-all ${
                      covered
                        ? 'border-neon-blue/40 text-neon-blue bg-neon-blue/5 neon-glow-sm'
                        : 'border-white/10 text-white/30'
                    }`}
                  >
                    {topic}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Timer */}
          {interviewConfig.useTimer && timeRemaining !== null && (
            <div className="p-4 border-b border-neon-blue/10">
              <h3 className="text-xs font-semibold text-white/60 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Clock size={12} /> Timer
              </h3>
              <p className={`text-2xl font-bold font-mono ${timeRemaining < 60 ? 'text-red-400' : 'text-neon-blue'}`}>
                {formatTime(timeRemaining)}
              </p>
            </div>
          )}

          {/* End Interview */}
          <div className="p-4 mt-auto">
            <button
              onClick={handleEndInterview}
              className="w-full py-2.5 rounded-xl glass-strong border border-red-500/30 text-red-400 text-sm font-medium hover:border-red-500/60 hover:bg-red-500/10 transition-all flex items-center justify-center gap-2"
            >
              <Square size={14} /> End Interview
            </button>
          </div>
        </aside>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          {/* Chat Header */}
          <div className="px-6 py-3 border-b border-neon-blue/10 flex items-center justify-between glass">
            <div className="flex items-center gap-3">
              <Logo size="sm" showText={false} />
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold text-white">InterviewBot</h2>
                  <span className="flex items-center gap-1 text-[10px] text-neon-blue uppercase tracking-wider">
                    <span className="w-2 h-2 rounded-full bg-neon-blue animate-pulse-blue" />
                    Live
                  </span>
                </div>
                <p className="text-xs text-white/40">AI Interview Agent</p>
              </div>
            </div>
            <div className="text-xs text-white/40">
              {answeredCount}/{totalQs} answered
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto chat-scroll px-4 sm:px-6 py-6 space-y-4">
            <AnimatePresence>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-3 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    {/* Avatar */}
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      msg.role === 'ai'
                        ? 'glass-strong neon-glow-sm'
                        : 'bg-gradient-to-br from-neon-blue/30 to-neon-royal/20'
                    }`}>
                      {msg.role === 'ai' ? (
                        <Logo size="sm" showText={false} />
                      ) : (
                        <span className="text-xs font-bold text-white">{getInitials(selectedCandidate.member.name)}</span>
                      )}
                    </div>
                    {/* Bubble */}
                    <div className={`relative px-4 py-3 rounded-2xl ${
                      msg.role === 'ai'
                        ? 'glass border-l-2 border-neon-blue/50 rounded-tl-sm'
                        : 'bg-neon-blue/15 border border-neon-blue/20 rounded-tr-sm'
                    }`}>
                      {msg.questionNumber && (
                        <span className="inline-block mb-1.5 px-2 py-0.5 text-[10px] font-mono rounded bg-neon-blue/20 text-neon-blue border border-neon-blue/30">
                          Q{msg.questionNumber}
                        </span>
                      )}
                      {msg.topic && msg.role === 'ai' && msg.questionNumber && (
                        <span className="ml-1.5 inline-block px-1.5 py-0.5 text-[9px] rounded text-white/40 border border-white/10">
                          {msg.topic}
                        </span>
                      )}
                      <p className="text-sm text-white/85 leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing Indicator */}
            <AnimatePresence>
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex justify-start"
                >
                  <div className="flex gap-3 max-w-[80%]">
                    <div className="w-8 h-8 rounded-lg glass-strong neon-glow-sm flex items-center justify-center shrink-0">
                      <Logo size="sm" showText={false} />
                    </div>
                    <div className="glass border-l-2 border-neon-blue/50 rounded-2xl rounded-tl-sm px-4 py-4">
                      <div className="flex gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-neon-blue typing-dot" style={{ animationDelay: '0s' }} />
                        <span className="w-2 h-2 rounded-full bg-neon-blue typing-dot" style={{ animationDelay: '0.2s' }} />
                        <span className="w-2 h-2 rounded-full bg-neon-blue typing-dot" style={{ animationDelay: '0.4s' }} />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Input Area */}
          <div className="px-4 sm:px-6 py-4 border-t border-neon-blue/10 glass">
            <div className="glass-input rounded-2xl p-3 flex items-end gap-3">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type your answer here..."
                rows={1}
                className="flex-1 bg-transparent text-sm text-white placeholder-white/30 resize-none outline-none max-h-32"
                style={{ minHeight: '24px' }}
              />
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs text-white/30">{input.length}</span>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSend}
                  disabled={!input.trim() || isTyping}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                    input.trim() && !isTyping
                      ? 'bg-gradient-to-br from-neon-blue to-neon-royal neon-glow-sm'
                      : 'glass-input text-white/20'
                  }`}
                >
                  <Send size={16} className="text-white" />
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
