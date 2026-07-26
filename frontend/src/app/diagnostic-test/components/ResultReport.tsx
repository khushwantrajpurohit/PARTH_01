'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { FiArrowRight, FiAward, FiTarget, FiClock, FiTrendingUp, FiZap, FiCheckCircle, FiAlertCircle, FiBarChart2, FiBookOpen, FiCalendar } from 'react-icons/fi';

interface SubjectBreakdown {
  subject: string;
  score: number;
  total: number;
}

interface DiagnosticResultData {
  score: number;
  total: number;
  percentage: number;
  subject_breakdown: SubjectBreakdown[];
}

function AnimatedCounter({ value, suffix = '', duration = 1.5 }: { value: number; suffix?: string; duration?: number }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const steps = 60;
    const increment = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, (duration * 1000) / steps);
    return () => clearInterval(timer);
  }, [value, duration]);
  return <>{count}{suffix}</>;
}

const strengths = [
  'Strong analytical reasoning across multiple subjects',
  'Good understanding of core CS fundamentals',
  'Consistent accuracy in problem-solving',
];

const weaknesses = [
  'Needs practice in time-constrained environments',
  'Topic depth varies across subjects',
  'Review foundational concepts in weaker areas',
];

const recommendations = [
  'Focus 60% of study time on weaker subjects',
  'Take timed quizzes to improve speed',
  'Use spaced repetition for long-term retention',
];

function ScoreRing({ percentage }: { percentage: number }) {
  const circumference = 2 * Math.PI * 100;
  const dashOffset = circumference * (1 - percentage / 100);
  return (
    <div className="relative w-[200px] h-[200px]">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 240 240">
        <circle cx="120" cy="120" r="100" fill="none" stroke="#F3F4F6" strokeWidth="6" />
        <motion.circle
          cx="120"
          cy="120"
          r="100"
          fill="none"
          stroke="#111827"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 1.5, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="text-[3rem] font-semibold text-neutral-900 tracking-tight"
          >
            <AnimatedCounter value={Math.round(percentage)} suffix="%" duration={1.2} />
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.4 }}
            className="text-sm text-neutral-400 mt-1"
          >
            Score
          </motion.p>
        </div>
      </div>
    </div>
  );
}

function BarChart({ data }: { data: SubjectBreakdown[] }) {
  const maxVal = Math.max(...data.map((d) => d.total));
  return (
    <div className="space-y-3">
      {data.map((item, i) => {
        const pct = item.total > 0 ? (item.score / item.total) * 100 : 0;
        return (
          <motion.div
            key={item.subject}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 + i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm text-neutral-700">{item.subject}</span>
              <span className="text-xs text-neutral-400 tabular-nums">
                {item.score}/{item.total}
              </span>
            </div>
            <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 1, delay: 0.3 + i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-neutral-900"
              />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

export function ResultReport({ result }: { result: DiagnosticResultData }) {
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [confetti, setConfetti] = useState(false);

  useEffect(() => {
    setVisible(true);
    const t = setTimeout(() => setConfetti(true), 600);
    return () => clearTimeout(t);
  }, []);

  const predRank = useMemo(() => {
    const pct = result.percentage;
    if (pct >= 90) return 'Top 100';
    if (pct >= 80) return 'Top 500';
    if (pct >= 70) return 'Top 1000';
    if (pct >= 60) return 'Top 3000';
    return 'Top 5000';
  }, [result.percentage]);

  const recommendedHours = useMemo(() => {
    const base = 4;
    const factor = Math.max(0.5, (100 - result.percentage) / 50);
    return Math.round(base + factor);
  }, [result.percentage]);

  const particles = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 2,
        duration: 2 + Math.random() * 3,
        color: ['#111827', '#4F46E5', '#22C55E', '#F59E0B'][Math.floor(Math.random() * 4)],
        size: 3 + Math.random() * 5,
      })),
    []
  );

  return (
    <div className="relative min-h-screen bg-[#FAFAFB] overflow-y-auto">
      {/* Confetti */}
      {confetti && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {particles.map((p) => (
            <motion.div
              key={p.id}
              className="absolute"
              style={{
                left: `${p.x}%`,
                top: '-5%',
                width: p.size,
                height: p.size * 1.5,
                backgroundColor: p.color,
                borderRadius: '2px',
              }}
              animate={{
                y: [0, window.innerHeight + 100],
                x: [0, (Math.random() - 0.5) * 150],
                rotate: [0, 540],
                opacity: [1, 0.6, 0],
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                ease: [0.16, 1, 0.3, 1],
              }}
            />
          ))}
        </div>
      )}

      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-12"
        >
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-12 h-12 rounded-2xl bg-neutral-900 flex items-center justify-center mx-auto mb-6"
          >
            <FiZap className="w-5 h-5 text-white" />
          </motion.div>
          <h1 className="text-[clamp(2rem,5vw,3.5rem)] font-semibold text-neutral-900 tracking-[-0.03em] mb-3">
            Your Assessment Results
          </h1>
          <p className="text-neutral-400 max-w-md mx-auto">
            Here is a detailed analysis of your current level.
          </p>
        </motion.div>

        {/* Score + Stats row */}
        <div className="grid md:grid-cols-2 gap-8 mb-10">
          {/* Score ring */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center justify-center"
          >
            <ScoreRing percentage={result.percentage} />
          </motion.div>

          {/* Stats cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-3"
          >
            {[
              { icon: FiAward, label: 'Predicted Rank', value: predRank },
              { icon: FiTarget, label: 'Questions Correct', value: `${result.score}/${result.total}` },
              { icon: FiClock, label: 'Recommended Daily', value: `${recommendedHours}h/day` },
              { icon: FiTrendingUp, label: 'Accuracy', value: `${Math.round(result.percentage)}%` },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.08, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-neutral-100/80"
              >
                <div className="w-9 h-9 rounded-xl bg-neutral-100 flex items-center justify-center">
                  <stat.icon className="w-4 h-4 text-neutral-600" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-neutral-900">{stat.value}</div>
                  <div className="text-xs text-neutral-400">{stat.label}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Subject breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center">
              <FiBarChart2 className="w-4 h-4 text-neutral-600" />
            </div>
            <h2 className="text-lg font-semibold text-neutral-900">Subject Mastery</h2>
          </div>
          <div className="bg-white rounded-2xl border border-neutral-100/80 p-6">
            <BarChart data={result.subject_breakdown} />
          </div>
        </motion.div>

        {/* Strengths + Weaknesses */}
        <div className="grid md:grid-cols-2 gap-6 mb-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                <FiCheckCircle className="w-4 h-4 text-emerald-600" />
              </div>
              <h2 className="text-sm font-semibold text-neutral-900">Strengths</h2>
            </div>
            <div className="bg-white rounded-2xl border border-neutral-100/80 p-5 space-y-3">
              {strengths.map((s, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + i * 0.08, duration: 0.4 }}
                  className="flex items-start gap-3"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2" />
                  <span className="text-sm text-neutral-600">{s}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
                <FiAlertCircle className="w-4 h-4 text-amber-600" />
              </div>
              <h2 className="text-sm font-semibold text-neutral-900">Focus Areas</h2>
            </div>
            <div className="bg-white rounded-2xl border border-neutral-100/80 p-5 space-y-3">
              {weaknesses.map((s, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.75 + i * 0.08, duration: 0.4 }}
                  className="flex items-start gap-3"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2" />
                  <span className="text-sm text-neutral-600">{s}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* AI Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10"
        >
          <div className="bg-neutral-900 rounded-2xl p-6 text-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                <FiZap className="w-4 h-4 text-white" />
              </div>
              <h2 className="text-sm font-semibold">AI Summary</h2>
            </div>
            <p className="text-sm text-neutral-300 leading-relaxed mb-4">
              Based on your diagnostic assessment, you have a solid foundation but need focused preparation
              in specific areas. Your predicted rank of <span className="text-white font-medium">{predRank}</span> is achievable
              with consistent effort. We recommend studying <span className="text-white font-medium">{recommendedHours} hours/day</span> and
              focusing on weaker subjects first.
            </p>
            <div className="flex flex-wrap gap-2">
              {recommendations.map((r, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.9 + i * 0.08, duration: 0.4 }}
                  className="px-3 py-1.5 rounded-lg bg-white/10 text-xs text-neutral-300"
                >
                  {r}
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Next steps */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center gap-6"
        >
          <div className="grid grid-cols-3 gap-4 w-full max-w-lg">
            {[
              { icon: FiBookOpen, label: 'Study Plan', desc: 'Personalized roadmap' },
              { icon: FiTarget, label: 'Practice', desc: 'Topic-wise quizzes' },
              { icon: FiCalendar, label: 'Schedule', desc: `${recommendedHours}h/day` },
            ].map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.1 + i * 0.06, duration: 0.4 }}
                className="text-center p-4 rounded-2xl bg-white border border-neutral-100/80"
              >
                <div className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center mx-auto mb-2">
                  <item.icon className="w-4 h-4 text-neutral-600" />
                </div>
                <div className="text-xs font-semibold text-neutral-900">{item.label}</div>
                <div className="text-[10px] text-neutral-400 mt-0.5">{item.desc}</div>
              </motion.div>
            ))}
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => router.push('/dashboard')}
            className="group relative px-8 py-3.5 rounded-full bg-neutral-900 text-white text-sm font-medium overflow-hidden transition-shadow hover:shadow-lg hover:shadow-neutral-900/20"
          >
            <span className="relative z-10 flex items-center gap-2.5">
              Go to Dashboard
              <motion.span
                initial={{ x: 0 }}
                whileHover={{ x: 3 }}
                className="inline-flex"
              >
                <FiArrowRight className="w-4 h-4" />
              </motion.span>
            </span>
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
