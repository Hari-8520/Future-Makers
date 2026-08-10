import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Rocket, Clock, Zap, Layers, Target, Check, User } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { CURRICULUM_TOPICS, getCompletedDays, getInitials } from '@/lib/curriculum';
import type { Difficulty, InterviewMode, TimeLimit } from '@/types';
import PageLayout from '@/components/PageLayout';

const DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard'];
const MODES: InterviewMode[] = ['Comprehensive', 'Deep Dive'];
const TIME_LIMITS: TimeLimit[] = ['15 min', '30 min', 'No Limit'];

const TAG_COLORS: Record<string, string> = {
  RAG: 'border-neon-blue/40 text-neon-blue',
  'Vector Databases': 'border-cyan-400/40 text-cyan-300',
  'Prompt Engineering': 'border-sky-400/40 text-sky-300',
  'Agentic AI': 'border-blue-400/40 text-blue-300',
  MCP: 'border-teal-400/40 text-teal-300',
  'AI Deployment': 'border-indigo-400/40 text-indigo-300',
  'Production AI Systems': 'border-violet-400/40 text-violet-300',
};

export default function InterviewConfigPage() {
  const { selectedCandidate, curriculum, interviewConfig, setInterviewConfig, getDefaultFocusAreas } = useApp();
  const navigate = useNavigate();
  const [showCurriculum, setShowCurriculum] = useState(false);

  if (!selectedCandidate) {
    navigate('/dashboard');
    return null;
  }

  const completedDays = new Set(getCompletedDays(selectedCandidate));

  const toggleFocusArea = (topic: string) => {
    const current = interviewConfig.focusAreas;
    if (current.includes(topic)) {
      setInterviewConfig({ focusAreas: current.filter((t) => t !== topic) });
    } else {
      setInterviewConfig({ focusAreas: [...current, topic] });
    }
  };

  const handleLaunch = () => {
    if (interviewConfig.focusAreas.length === 0) {
      setInterviewConfig({ focusAreas: getDefaultFocusAreas() });
    }
    navigate('/interview/chat');
  };

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8 text-center"
        >
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Configure Your <span className="gradient-text">Interview</span>
          </h1>
          <p className="mt-3 text-white/50">Personalized to your cohort journey</p>
        </motion.div>

        {/* Candidate Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="glass rounded-2xl p-5 mb-6 flex items-center gap-4"
        >
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-neon-blue/30 to-neon-royal/20 flex items-center justify-center text-lg font-bold text-white shrink-0">
            {getInitials(selectedCandidate.member.name)}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <User size={14} className="text-neon-blue/60" />
              <h3 className="font-semibold text-white">{selectedCandidate.member.name}</h3>
            </div>
            <p className="text-sm text-white/50 mt-0.5">
              {selectedCandidate.member.jobRole} · {selectedCandidate.member.yearsExperience} yrs exp · {selectedCandidate.member.education}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-white/40 uppercase tracking-wider">Completed</p>
            <p className="text-lg font-bold gradient-text">{completedDays.size}/31 Days</p>
          </div>
        </motion.div>

        {/* Config Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="glass rounded-2xl p-6 space-y-6"
        >
          {/* Difficulty */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-white/80 mb-3">
              <Zap size={16} className="text-neon-blue" />
              Interview Difficulty
            </label>
            <div className="flex gap-2">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  onClick={() => setInterviewConfig({ difficulty: d })}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                    interviewConfig.difficulty === d
                      ? 'bg-gradient-to-r from-neon-blue to-neon-royal text-white neon-glow-sm'
                      : 'glass-input text-white/60 hover:text-white'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Focus Areas */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold text-white/80 mb-3">
              <Target size={16} className="text-neon-blue" />
              Focus Areas
              <span className="text-xs text-white/30 ml-1">(pre-checked from completed days)</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {CURRICULUM_TOPICS.map((topic) => {
                const selected = interviewConfig.focusAreas.includes(topic);
                const completed = getDefaultFocusAreas().includes(topic);
                return (
                  <button
                    key={topic}
                    onClick={() => toggleFocusArea(topic)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-300 ${
                      selected
                        ? `${TAG_COLORS[topic]} bg-white/5 neon-glow-sm`
                        : completed
                          ? 'border-white/15 text-white/50 hover:border-neon-blue/30'
                          : 'border-white/10 text-white/40 hover:border-neon-blue/30'
                    }`}
                  >
                    {selected && <Check size={10} className="inline mr-1" />}
                    {topic}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Number of Questions */}
          <div>
            <label className="flex items-center justify-between text-sm font-semibold text-white/80 mb-3">
              <span className="flex items-center gap-2">
                <Layers size={16} className="text-neon-blue" />
                Number of Questions
              </span>
              <span className="text-lg font-bold gradient-text">{interviewConfig.numQuestions}</span>
            </label>
            <input
              type="range"
              min={8}
              max={20}
              value={interviewConfig.numQuestions}
              onChange={(e) => setInterviewConfig({ numQuestions: Number(e.target.value) })}
              className="neon-slider w-full"
            />
            <div className="flex justify-between mt-1 text-xs text-white/30">
              <span>8</span>
              <span>20</span>
            </div>
          </div>

          {/* Interview Mode */}
          <div>
            <label className="text-sm font-semibold text-white/80 mb-3 block">Interview Mode</label>
            <div className="grid grid-cols-2 gap-3">
              {MODES.map((m) => (
                <button
                  key={m}
                  onClick={() => setInterviewConfig({ mode: m })}
                  className={`p-4 rounded-xl text-left transition-all duration-300 ${
                    interviewConfig.mode === m
                      ? 'glass-strong neon-border'
                      : 'glass-input hover:border-neon-blue/30'
                  }`}
                >
                  <p className="text-sm font-semibold text-white">{m}</p>
                  <p className="text-xs text-white/40 mt-1">
                    {m === 'Comprehensive' ? 'Covers 4+ curriculum days' : 'Focus on 1-2 topics'}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Time Limit */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-white/80">
                <Clock size={16} className="text-neon-blue" />
                Time Limit
              </label>
              <button
                onClick={() => setInterviewConfig({ useTimer: !interviewConfig.useTimer })}
                className={`relative w-11 h-6 rounded-full transition-all duration-300 ${
                  interviewConfig.useTimer ? 'bg-neon-blue/40' : 'bg-white/10'
                }`}
              >
                <motion.div
                  animate={{ x: interviewConfig.useTimer ? 20 : 2 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  className={`absolute top-0.5 w-5 h-5 rounded-full ${
                    interviewConfig.useTimer ? 'bg-neon-blue neon-glow-sm' : 'bg-white/30'
                  }`}
                />
              </button>
            </div>
            <AnimatePresence>
              {interviewConfig.useTimer && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex gap-2"
                >
                  {TIME_LIMITS.map((t) => (
                    <button
                      key={t}
                      onClick={() => setInterviewConfig({ timeLimit: t })}
                      className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${
                        interviewConfig.timeLimit === t
                          ? 'glass-strong text-neon-blue neon-glow-sm'
                          : 'glass-input text-white/50'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Curriculum Preview */}
          <div>
            <button
              onClick={() => setShowCurriculum(!showCurriculum)}
              className="w-full flex items-center justify-between p-3 rounded-xl glass-input hover:border-neon-blue/30 transition-all"
            >
              <span className="text-sm font-semibold text-white/80">Curriculum Preview (31 Days)</span>
              <motion.div animate={{ rotate: showCurriculum ? 180 : 0 }} transition={{ duration: 0.3 }}>
                <ChevronDown size={18} className="text-neon-blue" />
              </motion.div>
            </button>
            <AnimatePresence>
              {showCurriculum && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-3 overflow-hidden"
                >
                  <div className="space-y-4 max-h-96 overflow-y-auto chat-scroll pr-2">
                    {curriculum.modules.map((mod) => (
                      <div key={mod.n}>
                        <p className="text-xs text-neon-blue/60 uppercase tracking-wider mb-2">
                          Module {mod.n}: {mod.title}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {mod.days.map((dayNum) => {
                            const day = curriculum.days.find((d) => d.day === dayNum);
                            const isCompleted = completedDays.has(dayNum);
                            return (
                              <div
                                key={dayNum}
                                className={`flex items-center gap-2 p-2 rounded-lg text-xs ${
                                  isCompleted
                                    ? 'glass-strong border border-neon-blue/30 text-white'
                                    : 'glass-input text-white/40'
                                }`}
                              >
                                <span className={`w-6 h-6 rounded flex items-center justify-center text-[10px] font-bold ${
                                  isCompleted ? 'bg-neon-blue/20 text-neon-blue' : 'bg-white/5 text-white/30'
                                }`}>
                                  {dayNum}
                                </span>
                                <span className="truncate">{day?.title || `Day ${dayNum}`}</span>
                                {isCompleted && <Check size={12} className="ml-auto text-neon-blue" />}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Launch Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleLaunch}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-neon-blue to-neon-royal text-white font-bold text-lg neon-glow hover:neon-glow-lg transition-all duration-300 flex items-center justify-center gap-2"
          >
            <Rocket size={20} />
            Launch Interview
          </motion.button>
        </motion.div>
      </div>
    </PageLayout>
  );
}
