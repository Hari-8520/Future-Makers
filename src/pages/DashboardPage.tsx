import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from 'recharts';
import { CheckCircle2, Circle, SkipForward, ArrowRight, Target, ClipboardList, BookX, Gauge } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getCompletedDays, getSkippedDays, getCoverageByTopic, getReadinessScore, getInitials } from '@/lib/curriculum';
import PageLayout from '@/components/PageLayout';

const TAG_COLORS: Record<string, string> = {
  RAG: 'text-neon-blue border-neon-blue/30',
  'Vector Databases': 'text-cyan-300 border-cyan-400/30',
  'Prompt Engineering': 'text-sky-300 border-sky-400/30',
  'Agentic AI': 'text-blue-300 border-blue-400/30',
  MCP: 'text-teal-300 border-teal-400/30',
  'AI Deployment': 'text-indigo-300 border-indigo-400/30',
  'Production AI Systems': 'text-violet-300 border-violet-400/30',
};

export default function DashboardPage() {
  const { candidates, curriculum, selectedCandidate, selectCandidate, getDefaultFocusAreas, setInterviewConfig } = useApp();
  const navigate = useNavigate();

  const handleProceed = () => {
    if (!selectedCandidate) return;
    setInterviewConfig({ focusAreas: getDefaultFocusAreas() });
    navigate('/interview/config');
  };

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Candidate <span className="gradient-text">Dashboard</span>
          </h1>
          <div className="mt-2 h-1 w-32 bg-gradient-to-r from-neon-blue to-neon-royal rounded-full neon-glow-sm" />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Panel - Candidate Selector */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5 xl:col-span-4"
          >
            <div className="glass rounded-2xl p-5 sticky top-20">
              <h2 className="text-sm font-semibold text-white/80 uppercase tracking-wider mb-4">
                Select Candidate Profile
              </h2>
              <div className="space-y-3 max-h-[calc(100vh-16rem)] overflow-y-auto chat-scroll pr-2">
                {candidates.map((c) => {
                  const completed = getCompletedDays(c).length;
                  const isSelected = selectedCandidate?.member.id === c.member.id;
                  const topics = getCoverageByTopic(c).filter((t) => t.coverage > 0).map((t) => t.topic);
                  return (
                    <motion.button
                      key={c.member.id}
                      onClick={() => selectCandidate(c)}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className={`w-full text-left p-4 rounded-xl glass transition-all duration-300 ${
                        isSelected ? 'neon-border neon-glow-sm' : 'hover:border-neon-blue/40'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-neon-blue/30 to-neon-royal/20 flex items-center justify-center text-sm font-bold text-white shrink-0">
                          {getInitials(c.member.name)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-semibold text-white text-sm truncate">{c.member.name}</h3>
                            <span className="text-xs text-white/40 shrink-0">{c.member.jobRole}</span>
                          </div>
                          <p className="text-xs text-neon-blue/70 mt-1">
                            {completed}/31 Days · {c.signals.missionsCompleted} missions
                          </p>
                          <div className="mt-2 h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${(completed / 31) * 100}%` }}
                              transition={{ duration: 0.8, ease: 'easeOut' }}
                              className="h-full bg-gradient-to-r from-neon-blue to-neon-royal rounded-full"
                              style={{ boxShadow: '0 0 8px rgba(0,191,255,0.6)' }}
                            />
                          </div>
                          {topics.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1">
                              {topics.slice(0, 4).map((t) => (
                                <span
                                  key={t}
                                  className={`px-1.5 py-0.5 text-[10px] rounded border ${TAG_COLORS[t] || 'text-white/50 border-white/10'} bg-white/5`}
                                >
                                  {t}
                                </span>
                              ))}
                              {topics.length > 4 && (
                                <span className="px-1.5 py-0.5 text-[10px] text-white/40">
                                  +{topics.length - 4}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      {isSelected && (
                        <div className="mt-3 flex items-center justify-end">
                          <span className="text-xs text-neon-blue font-medium flex items-center gap-1">
                            <CheckCircle2 size={12} /> Selected
                          </span>
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Right Panel - Stats Overview */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="lg:col-span-7 xl:col-span-8"
          >
            <AnimatePresence mode="wait">
              {selectedCandidate ? (
                <motion.div
                  key={selectedCandidate.member.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4 }}
                >
                  {/* Stat Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <StatCard
                      icon={CheckCircle2}
                      label="Days Completed"
                      value={`${getCompletedDays(selectedCandidate).length}/31`}
                    />
                    <StatCard
                      icon={ClipboardList}
                      label="Missions Attempted"
                      value={String(selectedCandidate.signals.missionsCompleted)}
                    />
                    <StatCard
                      icon={BookX}
                      label="Topics Skipped"
                      value={String(getSkippedDays(selectedCandidate).length)}
                    />
                    <StatCard
                      icon={Gauge}
                      label="Readiness Score"
                      value={String(getReadinessScore(selectedCandidate))}
                      highlight
                    />
                  </div>

                  {/* Radar Chart */}
                  <div className="glass rounded-2xl p-6 mb-6">
                    <h3 className="text-sm font-semibold text-white/80 uppercase tracking-wider mb-4">
                      Curriculum Coverage
                    </h3>
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart data={getCoverageByTopic(selectedCandidate)}>
                          <PolarGrid stroke="rgba(0,191,255,0.15)" />
                          <PolarAngleAxis
                            dataKey="topic"
                            tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }}
                          />
                          <Radar
                            dataKey="coverage"
                            stroke="#00BFFF"
                            strokeWidth={2}
                            fill="#00BFFF"
                            fillOpacity={0.25}
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Missions Detail */}
                  <div className="glass rounded-2xl p-6 mb-6">
                    <h3 className="text-sm font-semibold text-white/80 uppercase tracking-wider mb-4">
                      Mission History
                    </h3>
                    <div className="space-y-2">
                      {selectedCandidate.missions.map((m) => {
                        const curDay = curriculum.days.find((d) => d.day === m.day);
                        return (
                          <div
                            key={m.day}
                            className="flex items-center gap-3 p-2.5 rounded-lg glass-input"
                          >
                            <div className="flex items-center gap-2 w-16 shrink-0">
                              {m.passed ? (
                                <CheckCircle2 size={14} className="text-neon-blue" />
                              ) : m.skipped ? (
                                <SkipForward size={14} className="text-orange-400/70" />
                              ) : (
                                <Circle size={14} className="text-red-400/50" />
                              )}
                              <span className="text-xs text-white/40 font-mono">D{m.day}</span>
                            </div>
                            <span className="text-sm text-white/70 flex-1 truncate">
                              {curDay?.title || m.title}
                            </span>
                            {m.attempts !== undefined && (
                              <span className="text-xs text-white/30">
                                {m.attempts} {m.attempts === 1 ? 'try' : 'tries'}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* CTA */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleProceed}
                    className="w-full py-4 rounded-xl bg-gradient-to-r from-neon-blue to-neon-royal text-white font-semibold neon-glow hover:neon-glow-lg transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    Proceed to Interview Config
                    <ArrowRight size={18} />
                  </motion.button>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="glass rounded-2xl p-12 flex flex-col items-center justify-center text-center min-h-[400px]"
                >
                  <div className="w-16 h-16 rounded-2xl glass-strong flex items-center justify-center mb-4 neon-glow-sm">
                    <Target size={28} className="text-neon-blue" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">Select a Candidate</h3>
                  <p className="text-white/50 max-w-sm">
                    Choose a candidate profile from the left panel to view their curriculum
                    progress, mission history, and readiness score.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </PageLayout>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  highlight,
}: {
  icon: typeof CheckCircle2;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className={`p-4 rounded-xl glass ${highlight ? 'neon-glow-sm' : ''} transition-all duration-300`}
    >
      <div className="flex items-center gap-2 mb-2">
        <Icon size={16} className={highlight ? 'text-neon-blue' : 'text-white/50'} />
        <span className="text-xs text-white/50 uppercase tracking-wider">{label}</span>
      </div>
      <p className={`text-2xl font-bold ${highlight ? 'gradient-text' : 'text-white'}`}>{value}</p>
    </motion.div>
  );
}
