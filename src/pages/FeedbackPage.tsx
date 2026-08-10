import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { ChevronDown, Download, RotateCcw, TrendingUp, Award, CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import PageLayout from '@/components/PageLayout';

function getScoreColor(score: number) {
  if (score >= 80) return '#22c55e';
  if (score >= 60) return '#00BFFF';
  return '#f97316';
}

function getScoreGlow(score: number) {
  if (score >= 80) return '0 0 12px rgba(34,197,94,0.5)';
  if (score >= 60) return '0 0 12px rgba(0,191,255,0.5)';
  return '0 0 12px rgba(249,115,22,0.5)';
}

export default function FeedbackPage() {
  const { feedback, selectedCandidate, resetInterview } = useApp();
  const navigate = useNavigate();
  const [expandedQ, setExpandedQ] = useState<number | null>(null);

  if (!feedback || !selectedCandidate) {
    return (
      <PageLayout>
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <div className="glass rounded-2xl p-12">
            <AlertCircle size={32} className="text-neon-blue mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">No Feedback Available</h2>
            <p className="text-white/50 mb-6">Complete an interview to see your feedback report.</p>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-neon-blue to-neon-royal text-white font-semibold neon-glow-sm"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      </PageLayout>
    );
  }

  const circumference = 2 * Math.PI * 70;
  const offset = circumference - (feedback.overallScore / 100) * circumference;

  const chartData = feedback.dayScores.map((d) => ({
    name: `D${d.day}`,
    score: d.score,
    label: d.title,
    topic: d.topic,
  }));

  return (
    <PageLayout>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Interview <span className="gradient-text">Feedback Report</span>
          </h1>
          <p className="mt-2 text-white/50">
            {feedback.candidateName} · {feedback.date}
          </p>
          <div className="mt-3 h-1 w-32 bg-gradient-to-r from-neon-blue to-neon-royal rounded-full neon-glow-sm" />
        </motion.div>

        {/* Overall Score Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="glass rounded-2xl p-8 mb-6 flex flex-col lg:flex-row items-center gap-8"
        >
          {/* Circular Score */}
          <div className="relative shrink-0">
            <svg width="180" height="180" viewBox="0 0 180 180" className="-rotate-90">
              <circle cx="90" cy="90" r="70" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
              <motion.circle
                cx="90" cy="90" r="70" fill="none"
                stroke="#00BFFF" strokeWidth="10" strokeLinecap="round"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: offset }}
                transition={{ duration: 1.5, ease: 'easeOut' }}
                style={{ filter: 'drop-shadow(0 0 8px rgba(0,191,255,0.6))' }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-5xl font-bold gradient-text">{feedback.overallScore}</span>
              <span className="text-sm text-white/40">/ 100</span>
            </div>
          </div>

          {/* Grade & Summary */}
          <div className="flex-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass-strong text-sm font-medium text-neon-blue mb-3">
              <Award size={14} />
              {feedback.grade}
            </div>
            <p className="text-white/70 leading-relaxed">{feedback.summary}</p>
          </div>
        </motion.div>

        {/* Score Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="glass rounded-2xl p-6 mb-6"
        >
          <h3 className="text-sm font-semibold text-white/80 uppercase tracking-wider mb-4 flex items-center gap-2">
            <TrendingUp size={16} className="text-neon-blue" />
            Score Breakdown by Curriculum Day
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis
                  dataKey="name"
                  tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }}
                  axisLine={{ stroke: 'rgba(0,191,255,0.15)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(0,191,255,0.05)' }}
                  contentStyle={{
                    background: 'rgba(10,10,15,0.95)',
                    border: '1px solid rgba(0,191,255,0.3)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                  labelStyle={{ color: 'rgba(255,255,255,0.6)' }}
                  formatter={(value) => [`${value}%`, 'Score']}
                  labelFormatter={(label) => {
                    const item = chartData.find((d) => d.name === String(label));
                    return item ? `${label}: ${item.label}` : String(label);
                  }}
                />
                <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={getScoreColor(entry.score)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex flex-wrap gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-white/50">
              <span className="w-3 h-3 rounded" style={{ background: '#22c55e', boxShadow: '0 0 8px rgba(34,197,94,0.4)' }} />
              Excellent (80%+)
            </span>
            <span className="flex items-center gap-1.5 text-white/50">
              <span className="w-3 h-3 rounded" style={{ background: '#00BFFF', boxShadow: '0 0 8px rgba(0,191,255,0.4)' }} />
              Good (60-80%)
            </span>
            <span className="flex items-center gap-1.5 text-white/50">
              <span className="w-3 h-3 rounded" style={{ background: '#f97316', boxShadow: '0 0 8px rgba(249,115,22,0.4)' }} />
              Needs Work (&lt;60%)
            </span>
          </div>
        </motion.div>

        {/* Question Analysis */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="glass rounded-2xl p-6 mb-6"
        >
          <h3 className="text-sm font-semibold text-white/80 uppercase tracking-wider mb-4">
            Question-by-Question Analysis
          </h3>
          <div className="space-y-2">
            {feedback.questionEvaluations.map((q, i) => (
              <div key={q.questionNumber} className="glass-input rounded-xl overflow-hidden">
                <button
                  onClick={() => setExpandedQ(expandedQ === i ? null : i)}
                  className="w-full flex items-center gap-3 p-4 text-left hover:bg-white/5 transition-colors"
                >
                  <span className="px-2 py-0.5 text-xs font-mono rounded bg-neon-blue/20 text-neon-blue border border-neon-blue/30 shrink-0">
                    Q{q.questionNumber}
                  </span>
                  <span className="text-xs text-white/40 border border-white/10 rounded px-1.5 py-0.5 shrink-0">
                    {q.topic}
                  </span>
                  <span className="text-sm text-white/70 flex-1 truncate">{q.question}</span>
                  <span
                    className="text-sm font-bold shrink-0"
                    style={{ color: getScoreColor(q.score), textShadow: getScoreGlow(q.score) }}
                  >
                    {q.score}
                  </span>
                  <motion.div animate={{ rotate: expandedQ === i ? 180 : 0 }} transition={{ duration: 0.2 }}>
                    <ChevronDown size={16} className="text-white/40" />
                  </motion.div>
                </button>
                <AnimatePresence>
                  {expandedQ === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 space-y-3 border-t border-white/5 pt-3">
                        <div>
                          <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Your Answer</p>
                          <p className="text-sm text-white/70 leading-relaxed">{q.answer || 'No answer provided'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-white/40 uppercase tracking-wider mb-1">AI Evaluation</p>
                          <div className="flex items-start gap-2">
                            <span
                              className="px-2 py-0.5 text-xs font-bold rounded shrink-0"
                              style={{
                                background: `${getScoreColor(q.score)}20`,
                                color: getScoreColor(q.score),
                                border: `1px solid ${getScoreColor(q.score)}40`,
                              }}
                            >
                              {q.score}/100
                            </span>
                            <p className="text-sm text-white/60 leading-relaxed">{q.feedback}</p>
                          </div>
                        </div>
                        {q.followUpTriggered && (
                          <div>
                            <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Follow-up Triggered</p>
                            <p className="text-sm text-neon-blue/70 italic">{q.followUpTriggered}</p>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Strengths & Improvements */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Strengths */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="glass rounded-2xl p-6"
          >
            <h3 className="text-sm font-semibold text-white/80 uppercase tracking-wider mb-4 flex items-center gap-2">
              <CheckCircle2 size={16} className="text-neon-blue" />
              Your Strengths
            </h3>
            <div className="space-y-2">
              {feedback.strengths.map((s, i) => (
                <motion.div
                  key={s}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  className="flex items-center gap-2 p-2.5 rounded-lg glass-input"
                >
                  <CheckCircle2 size={14} className="text-neon-blue shrink-0" />
                  <span className="text-sm text-white/70">{s}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Improvements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="glass rounded-2xl p-6"
          >
            <h3 className="text-sm font-semibold text-white/80 uppercase tracking-wider mb-4 flex items-center gap-2">
              <AlertCircle size={16} className="text-orange-400" />
              Areas to Strengthen
            </h3>
            <div className="space-y-3">
              {feedback.improvements.map((imp, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.6 + i * 0.1 }}
                  className="p-3 rounded-lg glass-input"
                >
                  <p className="text-sm font-medium text-orange-300/80 mb-1">{imp.topic}</p>
                  <p className="text-xs text-white/50 leading-relaxed">{imp.suggestion}</p>
                  <p className="text-xs text-neon-blue/50 mt-1.5">Revisit Day {imp.revisitDay}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="flex flex-col sm:flex-row gap-4"
        >
          <button
            onClick={() => navigate('/export')}
            className="flex-1 py-4 rounded-xl bg-gradient-to-r from-neon-blue to-neon-royal text-white font-semibold neon-glow hover:neon-glow-lg transition-all flex items-center justify-center gap-2"
          >
            <Download size={18} /> Export Results
          </button>
          <button
            onClick={() => {
              resetInterview();
              navigate('/dashboard');
            }}
            className="flex-1 py-4 rounded-xl glass-strong border border-neon-blue/30 text-white font-semibold hover:border-neon-blue/60 transition-all flex items-center justify-center gap-2"
          >
            <RotateCcw size={18} /> Retake Interview
          </button>
        </motion.div>
      </div>
    </PageLayout>
  );
}
