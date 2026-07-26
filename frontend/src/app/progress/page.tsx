'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiBarChart2, FiTrendingUp, FiTarget, FiClock, FiCheckCircle, FiAward,
} from 'react-icons/fi';
import { NavShell } from '@/components/shared/NavShell';
import { AppLayout } from '@/components/shared/AppLayout';
import { AICopilot } from '@/components/premium/AICopilot';
import { AnimatedCounter } from '@/components/premium/AnimatedCounter';
import { MasteryRing, MiniRing } from '@/components/premium/MasteryRing';
import { Sparkline } from '@/components/premium/Sparkline';

const subjects = [
  { name: 'Data Structures', accuracy: 85, color: 'bg-blue-500', weak: ['Heaps', 'AVL Trees'], quizzes: 6, hours: 24 },
  { name: 'Algorithms', accuracy: 72, color: 'bg-purple-500', weak: ['DP', 'Graph Algorithms'], quizzes: 4, hours: 18 },
  { name: 'Operating Systems', accuracy: 78, color: 'bg-emerald-500', weak: ['Deadlock', 'File Systems'], quizzes: 5, hours: 20 },
  { name: 'DBMS', accuracy: 82, color: 'bg-rose-500', weak: ['Normalization'], quizzes: 3, hours: 14 },
  { name: 'Computer Networks', accuracy: 65, color: 'bg-amber-500', weak: ['TCP', 'Routing'], quizzes: 4, hours: 16 },
  { name: 'TOC', accuracy: 58, color: 'bg-cyan-500', weak: ['Pumping Lemma', 'Turing Machines'], quizzes: 2, hours: 10 },
  { name: 'Compiler Design', accuracy: 45, color: 'bg-orange-500', weak: ['Parsing', 'Optimization'], quizzes: 2, hours: 8 },
  { name: 'Digital Logic', accuracy: 90, color: 'bg-teal-500', weak: ['Sequential Circuits'], quizzes: 3, hours: 12 },
];

const weeklyData = [30, 45, 50, 42, 68, 55, 72];
const monthlyTrend = [320, 380, 420, 480, 520, 610];

export default function ProgressPage() {
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<'weekly' | 'monthly'>('weekly');

  const overallMastery = Math.round(subjects.reduce((s, sub) => s + sub.accuracy, 0) / subjects.length);

  return (
    <NavShell>
      <AppLayout>
        <div className="space-y-6">
          {/* Header + Toggle */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center justify-between"
          >
            <div>
              <h1 className="text-base font-semibold text-neutral-900">Analytics</h1>
              <p className="text-xs text-neutral-400 mt-0.5">Track your learning journey</p>
            </div>
            <div className="flex items-center gap-1 bg-neutral-100 rounded-lg p-0.5">
              {(['weekly', 'monthly'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setTimeRange(r)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-300 ${
                    timeRange === r ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-700'
                  }`}
                >
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Top stats row */}
          <div className="grid grid-cols-12 gap-4">
            <div className="col-span-12 md:col-span-3">
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="bg-white rounded-2xl border border-neutral-100/80 p-5 flex items-center gap-4"
              >
                <MasteryRing percentage={overallMastery} size={72} strokeWidth={5} label="Mastery" />
                <div>
                  <div className="text-sm font-semibold text-neutral-900">Overall</div>
                  <div className="text-[11px] text-neutral-400 mt-0.5">{subjects.length} subjects</div>
                  <div className="flex items-center gap-1 mt-2">
                    <FiTrendingUp className="w-3 h-3 text-emerald-500" />
                    <span className="text-[10px] text-emerald-600 font-medium">+5% this month</span>
                  </div>
                </div>
              </motion.div>
            </div>
            {[
              { icon: FiTarget, label: 'Accuracy', value: overallMastery, suffix: '%', color: 'bg-blue-50 text-blue-600' },
              { icon: FiCheckCircle, label: 'Questions', value: 1247, suffix: '', color: 'bg-emerald-50 text-emerald-600' },
              { icon: FiClock, label: 'Study Hours', value: 186, suffix: 'h', color: 'bg-purple-50 text-purple-600' },
            ].map((s, i) => (
              <div key={s.label} className="col-span-4 md:col-span-3">
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + i * 0.04, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="bg-white rounded-2xl border border-neutral-100/80 p-5"
                >
                  <div className={`w-8 h-8 rounded-lg ${s.color} flex items-center justify-center mb-3`}>
                    <s.icon className="w-4 h-4" />
                  </div>
                  <div className="text-xl font-semibold text-neutral-900">
                    <AnimatedCounter value={s.value} suffix={s.suffix} />
                  </div>
                  <div className="text-xs text-neutral-400 mt-0.5">{s.label}</div>
                </motion.div>
              </div>
            ))}
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-12 gap-4">
            {/* Subject Mastery */}
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="col-span-12 md:col-span-4"
            >
              <div className="bg-white rounded-2xl border border-neutral-100/80 p-4 space-y-3">
                <h2 className="text-[11px] font-semibold text-neutral-900 uppercase tracking-wider">Subject Mastery</h2>
                {subjects.slice(0, 6).map((sub, i) => (
                  <motion.div
                    key={sub.name}
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.12 + i * 0.03, duration: 0.3 }}
                  >
                    <div className="flex items-center gap-3">
                      <MiniRing percentage={sub.accuracy} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-neutral-700">{sub.name}</span>
                          <span className="text-[10px] text-neutral-400 tabular-nums">{sub.accuracy}%</span>
                        </div>
                        <div className="w-full h-1 bg-neutral-100 rounded-full overflow-hidden mt-1">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${sub.accuracy}%` }}
                            transition={{ duration: 0.8, delay: 0.15 + i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                            className={`h-full rounded-full ${sub.color}`}
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Weekly / Monthly Trend */}
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.13, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="col-span-12 md:col-span-4"
            >
              <div className="bg-white rounded-2xl border border-neutral-100/80 p-4">
                <h2 className="text-[11px] font-semibold text-neutral-900 uppercase tracking-wider mb-4">
                  {timeRange === 'weekly' ? 'Weekly Progress' : 'Monthly Trend'}
                </h2>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <div className="text-lg font-semibold text-neutral-900">
                      <AnimatedCounter value={timeRange === 'weekly' ? 72 : 610} suffix="%" />
                    </div>
                    <div className="text-[10px] text-neutral-400">Average accuracy</div>
                  </div>
                  <Sparkline data={timeRange === 'weekly' ? weeklyData : monthlyTrend} height={36} width={80} />
                </div>
                <div className="space-y-1.5">
                  {(timeRange === 'weekly' ? weeklyData : monthlyTrend).map((v, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="text-[9px] text-neutral-400 w-6 text-right">{i + 1}</span>
                      <div className="flex-1 h-2 bg-neutral-100 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${v}%` }}
                          transition={{ duration: 0.6, delay: 0.15 + i * 0.03, ease: [0.16, 1, 0.3, 1] }}
                          className="h-full rounded-full bg-neutral-900"
                        />
                      </div>
                      <span className="text-[9px] text-neutral-400 w-8">{v}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* AI Insights */}
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="col-span-12 md:col-span-4"
            >
              <div className="bg-white rounded-2xl border border-neutral-100/80 p-4 space-y-3">
                <h2 className="text-[11px] font-semibold text-neutral-900 uppercase tracking-wider">AI Insights</h2>
                {[
                  { icon: FiAward, label: 'Predicted Rank', value: 'Top 500', detail: 'With current pace' },
                  { icon: FiTarget, label: 'Weakest', value: 'Compiler Design', detail: '45% accuracy' },
                  { icon: FiTrendingUp, label: 'Recommended', value: '4.5h / day', detail: 'To reach Top 500' },
                  { icon: FiClock, label: 'Days to GATE', value: '148', detail: 'Start revision plan' },
                ].map((item, i) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.18 + i * 0.04, duration: 0.3 }}
                    className="flex items-center gap-3"
                  >
                    <div className="w-7 h-7 rounded-lg bg-neutral-100 flex items-center justify-center">
                      <item.icon className="w-3.5 h-3.5 text-neutral-600" />
                    </div>
                    <div className="flex-1">
                      <div className="text-xs font-semibold text-neutral-900">{item.value}</div>
                      <div className="text-[10px] text-neutral-400">{item.detail}</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Subject cards */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="grid grid-cols-12 gap-4">
              {subjects.map((sub, i) => {
                const isExpanded = expandedSubject === sub.name;
                return (
                  <motion.div
                    key={sub.name}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + i * 0.03, duration: 0.3 }}
                    className="col-span-12 sm:col-span-6 lg:col-span-3"
                  >
                    <button
                      onClick={() => setExpandedSubject(isExpanded ? null : sub.name)}
                      className="w-full text-left bg-white rounded-2xl border border-neutral-100/80 p-4 hover:border-neutral-200 transition-all group"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2.5">
                          <MiniRing percentage={sub.accuracy} size={36} strokeWidth={3} />
                          <span className="text-sm font-medium text-neutral-900">{sub.name}</span>
                        </div>
                        <motion.div
                          animate={{ rotate: isExpanded ? 180 : 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          <FiAward className="w-4 h-4 text-neutral-300" />
                        </motion.div>
                      </div>
                      <div className="flex items-center gap-3 text-[10px] text-neutral-400">
                        <span>{sub.quizzes} quizzes</span>
                        <span>{sub.hours}h studied</span>
                      </div>
                      <div className="w-full h-1 bg-neutral-100 rounded-full overflow-hidden mt-2">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${sub.accuracy}%` }}
                          transition={{ duration: 0.8, delay: 0.25 + i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                          className={`h-full rounded-full ${sub.color}`}
                        />
                      </div>
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="pt-3 mt-3 border-t border-neutral-100 space-y-2">
                              <div className="text-[10px] font-medium text-neutral-700">Weak Topics</div>
                              {sub.weak.map((w) => (
                                <div key={w} className="flex items-center gap-2">
                                  <div className="w-1 h-1 rounded-full bg-amber-500" />
                                  <span className="text-[10px] text-neutral-500">{w}</span>
                                </div>
                              ))}
                              <button className="text-[10px] text-neutral-900 font-medium hover:text-neutral-700 transition-colors mt-1">
                                Practice →
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </AppLayout>
      <AICopilot />
    </NavShell>
  );
}
