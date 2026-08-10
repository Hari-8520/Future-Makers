import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Zap, Target, BarChart3, Sparkles, CheckCircle2 } from 'lucide-react';
import PageLayout from '@/components/PageLayout';
import Logo from '@/components/Logo';

const features = [
  { icon: Zap, title: 'Adaptive Questions', desc: 'AI-generated questions tailored to each candidate curriculum progress.' },
  { icon: Target, title: 'Focused Assessment', desc: 'Targeted evaluation across RAG, Vector DBs, Prompt Engineering, Agents, MCP & Deployment.' },
  { icon: BarChart3, title: 'Detailed Analytics', desc: 'Comprehensive feedback with day-by-day scores and improvement recommendations.' },
];

const stats = [
  { value: '20+', label: 'Candidates' },
  { value: '31', label: 'Curriculum Days' },
  { value: '7', label: 'Core Topics' },
  { value: 'AI', label: 'Powered' },
];

export default function LandingPage() {
  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="pt-20 pb-16 text-center"
        >
          <div className="flex justify-center mb-8">
            <Logo size="xl" />
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white max-w-4xl mx-auto leading-tight">
            AI-Powered <span className="gradient-text neon-text">Interview Agent</span>
          </h1>
          <p className="mt-6 text-lg text-white/60 max-w-2xl mx-auto leading-relaxed">
            Conduct technical interviews with AI precision. Evaluate candidates across your
            curriculum with adaptive questioning and comprehensive feedback reports.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-neon-blue to-neon-royal text-white font-semibold neon-glow hover:neon-glow-lg transition-all duration-300"
              >
                Start Interviewing
                <ArrowRight size={20} />
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl glass-strong text-white font-medium hover:border-neon-blue/40 transition-all duration-300"
              >
                View Dashboard
              </Link>
            </motion.div>
          </div>
        </motion.section>

        {/* Stats Bar */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-20"
        >
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.3 + i * 0.1 }}
              className="glass rounded-2xl p-6 text-center"
            >
              <p className="text-3xl font-bold gradient-text">{stat.value}</p>
              <p className="text-sm text-white/50 mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </motion.section>

        {/* Features */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="pb-20"
        >
          <h2 className="font-display text-3xl font-bold text-white text-center mb-12">
            Why <span className="gradient-text">InterviewAgent</span>?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 + i * 0.1 }}
                whileHover={{ y: -6 }}
                className="glass rounded-2xl p-6 hover:border-neon-blue/30 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl glass-strong flex items-center justify-center mb-4 neon-glow-sm">
                  <feature.icon size={24} className="text-neon-blue" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-white/50 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* CTA */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="pb-20"
        >
          <div className="glass-strong rounded-3xl p-10 text-center neon-glow">
            <Sparkles size={32} className="text-neon-blue mx-auto mb-4" />
            <h2 className="font-display text-2xl font-bold text-white mb-4">
              Ready to Evaluate Your Cohort?
            </h2>
            <p className="text-white/50 mb-8 max-w-xl mx-auto">
              Select a candidate, configure the interview, and get instant AI-powered feedback
              with detailed analytics.
            </p>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-neon-blue to-neon-royal text-white font-semibold neon-glow hover:neon-glow-lg transition-all duration-300"
              >
                Get Started
                <ArrowRight size={20} />
              </Link>
            </motion.div>
            <div className="mt-6 flex items-center justify-center gap-2 text-sm text-white/40">
              <CheckCircle2 size={14} className="text-neon-blue/60" />
              No setup required — data is preloaded
            </div>
          </div>
        </motion.section>
      </div>
    </PageLayout>
  );
}
