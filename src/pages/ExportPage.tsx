import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, FileJson, FileCode, Download, Link2, Check, Award, ArrowLeft } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import PageLayout from '@/components/PageLayout';

type ExportFormat = 'pdf' | 'json' | 'text';

const FORMATS = [
  { id: 'pdf' as ExportFormat, icon: FileText, title: 'PDF Report', desc: 'Full detailed report with charts and analysis', emoji: '📄' },
  { id: 'json' as ExportFormat, icon: FileJson, title: 'JSON Data', desc: 'Raw structured feedback data matching API format', emoji: '📊' },
  { id: 'text' as ExportFormat, icon: FileCode, title: 'Summary Text', desc: 'Plain text summary of your interview', emoji: '📋' },
];

export default function ExportPage() {
  const { feedback, selectedCandidate, resetInterview } = useApp();
  const navigate = useNavigate();
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>('pdf');
  const [copied, setCopied] = useState(false);

  if (!feedback || !selectedCandidate) {
    return (
      <PageLayout>
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <div className="glass rounded-2xl p-12">
            <h2 className="text-xl font-semibold text-white mb-2">No Results to Export</h2>
            <p className="text-white/50 mb-6">Complete an interview first to generate exportable results.</p>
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

  const handleCopyLink = () => {
    const shareLink = `${window.location.origin}/report/${feedback.candidateId}`;
    navigator.clipboard.writeText(shareLink).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleDownload = () => {
    let content = '';
    let mimeType = '';
    let extension = '';

    if (selectedFormat === 'json') {
      content = JSON.stringify(feedback, null, 2);
      mimeType = 'application/json';
      extension = 'json';
    } else if (selectedFormat === 'text') {
      content = `INTERVIEW FEEDBACK REPORT\n========================\n\nCandidate: ${feedback.candidateName}\nDate: ${feedback.date}\nOverall Score: ${feedback.overallScore}/100\nGrade: ${feedback.grade}\n\nSUMMARY\n-------\n${feedback.summary}\n\nSCORE BREAKDOWN\n---------------\n${feedback.dayScores.map((d) => `Day ${d.day} (${d.topic}): ${d.score}%`).join('\n')}\n\nQUESTION ANALYSIS\n----------------\n${feedback.questionEvaluations.map((q) => `Q${q.questionNumber} [${q.topic}] Score: ${q.score}\n  Q: ${q.question}\n  A: ${q.answer}\n  Feedback: ${q.feedback}\n`).join('\n')}\n\nSTRENGTHS\n---------\n${feedback.strengths.map((s) => `- ${s}`).join('\n')}\n\nAREAS TO STRENGTHEN\n-------------------\n${feedback.improvements.map((i) => `- ${i.topic}: ${i.suggestion} (Revisit Day ${i.revisitDay})`).join('\n')}`;
      mimeType = 'text/plain';
      extension = 'txt';
    } else {
      content = `INTERVIEW FEEDBACK REPORT\n========================\n\nCandidate: ${feedback.candidateName}\nDate: ${feedback.date}\nOverall Score: ${feedback.overallScore}/100\nGrade: ${feedback.grade}\n\n${feedback.summary}\n\nDay Scores:\n${feedback.dayScores.map((d) => `  Day ${d.day} - ${d.title}: ${d.score}%`).join('\n')}\n\nStrengths: ${feedback.strengths.join(', ')}\n\nImprovements:\n${feedback.improvements.map((i) => `  - ${i.topic}: ${i.suggestion}`).join('\n')}`;
      mimeType = 'text/plain';
      extension = 'txt';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interview-report-${feedback.candidateId}.${extension}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8 text-center"
        >
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white">
            Export Your <span className="gradient-text">Interview Results</span>
          </h1>
          <p className="mt-3 text-white/50">Download or share your personalized interview report</p>
        </motion.div>

        {/* Preview Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="glass rounded-2xl p-6 mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-white/40 uppercase tracking-wider">Report Preview</p>
              <h3 className="text-lg font-semibold text-white mt-1">{feedback.candidateName}</h3>
              <p className="text-sm text-white/50">{feedback.date}</p>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2 justify-end mb-1">
                <Award size={16} className="text-neon-blue" />
                <span className="text-sm text-neon-blue font-medium">{feedback.grade}</span>
              </div>
              <p className="text-3xl font-bold gradient-text">{feedback.overallScore}<span className="text-base text-white/30">/100</span></p>
            </div>
          </div>

          {/* Topic Breakdown */}
          <div className="space-y-2">
            {feedback.dayScores.map((d) => (
              <div key={d.day} className="flex items-center gap-3">
                <span className="text-xs text-white/40 w-32 truncate">{d.topic}</span>
                <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${d.score}%` }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                    className="h-full rounded-full"
                    style={{
                      background: d.score >= 80 ? '#22c55e' : d.score >= 60 ? '#00BFFF' : '#f97316',
                      boxShadow: `0 0 8px ${d.score >= 80 ? 'rgba(34,197,94,0.4)' : d.score >= 60 ? 'rgba(0,191,255,0.4)' : 'rgba(249,115,22,0.4)'}`,
                    }}
                  />
                </div>
                <span className="text-xs text-white/60 w-10 text-right">{d.score}%</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Format Options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6"
        >
          {FORMATS.map((fmt) => (
            <motion.button
              key={fmt.id}
              onClick={() => setSelectedFormat(fmt.id)}
              whileHover={{ y: -4 }}
              className={`p-5 rounded-2xl text-left transition-all duration-300 ${
                selectedFormat === fmt.id
                  ? 'glass-strong neon-border'
                  : 'glass hover:border-neon-blue/30'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-10 h-10 rounded-xl glass-input flex items-center justify-center">
                  <fmt.icon size={20} className={selectedFormat === fmt.id ? 'text-neon-blue' : 'text-white/50'} />
                </div>
                {selectedFormat === fmt.id && (
                  <div className="w-5 h-5 rounded-full bg-neon-blue/20 flex items-center justify-center">
                    <Check size={12} className="text-neon-blue" />
                  </div>
                )}
              </div>
              <h4 className="text-sm font-semibold text-white mb-1">{fmt.title}</h4>
              <p className="text-xs text-white/40 leading-relaxed">{fmt.desc}</p>
            </motion.button>
          ))}
        </motion.div>

        {/* Download Button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleDownload}
          className="w-full py-4 rounded-xl bg-gradient-to-r from-neon-blue to-neon-royal text-white font-bold text-lg neon-glow hover:neon-glow-lg transition-all flex items-center justify-center gap-2 mb-6"
        >
          <Download size={20} /> Download Report
        </motion.button>

        {/* Share Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="glass rounded-2xl p-6 mb-6"
        >
          <h3 className="text-sm font-semibold text-white/80 uppercase tracking-wider mb-4">Share Results</h3>
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleCopyLink}
              className="flex-1 py-3 rounded-xl glass-input text-white font-medium hover:border-neon-blue/40 transition-all flex items-center justify-center gap-2"
            >
              {copied ? <Check size={16} className="text-neon-blue" /> : <Link2 size={16} />}
              {copied ? 'Link Copied!' : 'Copy Shareable Link'}
            </button>
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl glass-input">
              <span className="text-xs text-white/40 uppercase tracking-wider">Score Badge</span>
              <div className="px-3 py-1 rounded-lg bg-gradient-to-r from-neon-blue/20 to-neon-royal/10 border border-neon-blue/30">
                <span className="text-sm font-bold gradient-text">{feedback.overallScore}/100</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Start New */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          onClick={() => {
            resetInterview();
            navigate('/dashboard');
          }}
          className="w-full py-3.5 rounded-xl glass-strong border border-neon-blue/20 text-white/70 font-medium hover:text-white hover:border-neon-blue/40 transition-all flex items-center justify-center gap-2"
        >
          <ArrowLeft size={16} /> Interview Another Candidate
        </motion.button>
      </div>
    </PageLayout>
  );
}
