'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  FiBookOpen, FiHelpCircle, FiBarChart2, FiRefreshCw, FiMap, FiTarget,
  FiClock, FiCheckCircle, FiTrendingUp, FiArrowRight, FiAward, FiZap,
  FiPlay, FiCalendar, FiCpu,
} from 'react-icons/fi';
import { NavShell } from '@/components/shared/NavShell';
import { AppLayout } from '@/components/shared/AppLayout';
import { AICopilot } from '@/components/premium/AICopilot';
import { AnimatedCounter } from '@/components/premium/AnimatedCounter';
import { MasteryRing } from '@/components/premium/MasteryRing';
import { StudyHeatmap } from '@/components/premium/Heatmap';
import { Sparkline } from '@/components/premium/Sparkline';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import type { TodayPlan, ProgressSummary } from '@/types';
import clsx from 'clsx';

const quickActions = [
  { label: 'Study', href: '/study', icon: FiBookOpen, desc: 'Learn new topics', tag: '3 due' },
  { label: 'Quiz', href: '/quiz', icon: FiHelpCircle, desc: 'Test knowledge', tag: '4 ready' },
  { label: 'PYQ Practice', href: '/pyq', icon: FiTarget, desc: 'Previous year', tag: '12 new' },
  { label: 'Revision', href: '/revision', icon: FiRefreshCw, desc: 'Due for review', tag: '2 today' },
  { label: 'Mock Test', href: '/gate-test', icon: FiPlay, desc: 'Full length', tag: 'Available' },
  { label: 'Flashcards', href: '/study', icon: FiZap, desc: 'Quick review', tag: '24 cards' },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [plan, setPlan] = useState<TodayPlan | null>(null);
  const [progress, setProgress] = useState<ProgressSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [planData, progressData] = await Promise.all([
          api.get<{ plan: TodayPlan }>('/roadmap/today').then(d => d.plan).catch(() => null),
          api.get<ProgressSummary>('/progress/summary').catch(() => null),
        ]);
        if (planData) setPlan(planData);
        if (progressData) setProgress(progressData);
      } catch {} finally { setLoading(false); }
    })();
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Morning' : hour < 18 ? 'Afternoon' : 'Evening';
  const streak = progress?.current_streak || 0;
  const totalHours = progress?.total_study_hours || 0;
  const avgScore = progress?.average_quiz_score || 0;
  const weakCount = progress?.weak_topics?.length || 0;
  const completion = totalHours > 0 ? Math.min(100, Math.round((totalHours / 620) * 100)) : 0;

  return (
    <NavShell>
      <AppLayout>
        <div className="space-y-6">
          {/* Hero Row */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-12 gap-4"
          >
            {/* Greeting + Focus */}
            <div className="col-span-12 lg:col-span-8">
              <div className="bg-white rounded-2xl border border-neutral-100/80 p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-neutral-900 flex items-center justify-center text-white font-semibold text-sm">
                        {user?.name?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <h1 className="text-lg font-semibold text-neutral-900">
                          Good {greeting}, {user?.name?.split(' ')[0] || 'there'}
                        </h1>
                        <p className="text-xs text-neutral-400 mt-0.5">{streak > 0 ? `${streak}-day streak` : 'Start your learning journey'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-neutral-100 text-[11px] font-medium text-neutral-600">
                        <FiTarget className="w-3 h-3" />
                        Focus: {weakCount > 0 ? `${weakCount} weak topics` : 'All caught up'}
                      </div>
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-neutral-100 text-[11px] font-medium text-neutral-600">
                        <FiClock className="w-3 h-3" />
                        148 days to GATE
                      </div>
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-neutral-100 text-[11px] font-medium text-neutral-600">
                        <FiTrendingUp className="w-3 h-3" />
                        Avg: {avgScore}%
                      </div>
                    </div>
                  </div>
                  <MasteryRing percentage={completion} size={72} strokeWidth={5} label="Progress" />
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="col-span-12 lg:col-span-4 grid grid-cols-2 gap-4">
              {[
                { label: 'Study Today', value: totalHours, suffix: 'h', icon: FiClock, color: 'bg-blue-50 text-blue-600' },
                { label: 'Weekly Target', value: Math.min(35, totalHours), suffix: '/35h', icon: FiAward, color: 'bg-emerald-50 text-emerald-600' },
                { label: 'Questions', value: progress?.total_quizzes_taken || 0, suffix: '', icon: FiCheckCircle, color: 'bg-purple-50 text-purple-600' },
                { label: 'AIR Estimate', value: 'Top', suffix: ' 500', icon: FiTrendingUp, color: 'bg-amber-50 text-amber-600' },
              ].map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.04, duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="bg-white rounded-xl border border-neutral-100/80 p-3"
                >
                  <div className={`w-7 h-7 rounded-lg ${s.color} flex items-center justify-center mb-1.5`}>
                    <s.icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-base font-semibold text-neutral-900 tabular-nums">
                    {typeof s.value === 'number' ? <AnimatedCounter value={s.value} suffix={s.suffix} /> : s.value + s.suffix}
                  </div>
                  <div className="text-[10px] text-neutral-400">{s.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Two-column main area */}
          <div className="grid grid-cols-12 gap-6">
            {/* Left column - main content */}
            <div className="col-span-12 lg:col-span-8 space-y-6">
              {/* Quick Actions */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-[11px] font-semibold text-neutral-900 uppercase tracking-wider">Quick Actions</h2>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {quickActions.map((a, i) => (
                    <motion.div
                      key={a.label}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 + i * 0.03, duration: 0.3 }}
                    >
                      <Link
                        href={a.href}
                        className="group block p-3 rounded-xl bg-white border border-neutral-100/80 hover:border-neutral-200 hover:shadow-soft transition-all duration-400 ease-apple"
                      >
                        <div className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center mb-2 group-hover:bg-neutral-200 transition-colors">
                          <a.icon className="w-4 h-4 text-neutral-600" />
                        </div>
                        <div className="text-xs font-medium text-neutral-900">{a.label}</div>
                        <div className="text-[9px] text-neutral-400 mt-0.5">{a.desc}</div>
                        <div className="inline-block mt-1.5 px-1.5 py-0.5 rounded bg-neutral-100 text-[8px] font-medium text-neutral-500">{a.tag}</div>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Today's Plan */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-[11px] font-semibold text-neutral-900 uppercase tracking-wider">Today&apos;s Tasks</h2>
                  <Link href="/roadmap" className="text-[10px] text-neutral-400 hover:text-neutral-600 transition-colors flex items-center gap-1">
                    View all <FiArrowRight className="w-3 h-3" />
                  </Link>
                </div>
                <div className="bg-white rounded-2xl border border-neutral-100/80 p-4">
                  {plan && plan.topics?.length > 0 ? (
                    <div className="space-y-1">
                      {plan.topics.slice(0, 5).map((topic, i) => (
                        <motion.div
                          key={topic.id}
                          initial={{ opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.3 + i * 0.04, duration: 0.3 }}
                        >
                          <Link
                            href={topic.type === 'quiz' ? `/quiz/${topic.id}` : `/study/${encodeURIComponent(topic.title)}`}
                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-neutral-50 transition-colors group"
                          >
                            <div className={clsx(
                              'w-8 h-8 rounded-lg flex items-center justify-center shrink-0',
                              topic.type === 'study' && 'bg-blue-50 text-blue-600',
                              topic.type === 'quiz' && 'bg-purple-50 text-purple-600',
                              topic.type === 'revision' && 'bg-amber-50 text-amber-600',
                              topic.type === 'pyq' && 'bg-rose-50 text-rose-600',
                            )}>
                              {topic.type === 'study' && <FiBookOpen className="w-4 h-4" />}
                              {topic.type === 'quiz' && <FiHelpCircle className="w-4 h-4" />}
                              {topic.type === 'revision' && <FiRefreshCw className="w-4 h-4" />}
                              {topic.type === 'pyq' && <FiTarget className="w-4 h-4" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium text-neutral-900 truncate">{topic.title}</div>
                              <div className="text-[10px] text-neutral-400">{topic.subject}</div>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-[10px] text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded-full">{topic.estimated_minutes}m</span>
                              <div className={clsx('w-4 h-4 rounded-full border-2 flex items-center justify-center', topic.completed ? 'bg-neutral-900 border-neutral-900' : 'border-neutral-300')}>
                                {topic.completed && <FiCheckCircle className="w-2.5 h-2.5 text-white" />}
                              </div>
                            </div>
                          </Link>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-6 text-neutral-400">
                      <FiBookOpen className="w-8 h-8 mx-auto mb-2 text-neutral-300" />
                      <p className="text-xs">No topics scheduled for today</p>
                    </div>
                  )}
                  {plan && (
                    <div className="mt-3 pt-3 border-t border-neutral-100 flex items-center justify-between">
                      <span className="text-[10px] text-neutral-400">{plan.total_study_time} min total</span>
                      <span className="text-[10px] font-medium text-neutral-600">
                        {plan.topics?.filter(t => t.completed).length || 0}/{plan.topics?.length || 0} done
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>

              {/* Study Heatmap */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-[11px] font-semibold text-neutral-900 uppercase tracking-wider">Activity</h2>
                  <span className="text-[10px] text-neutral-400">Last 12 weeks</span>
                </div>
                <div className="bg-white rounded-2xl border border-neutral-100/80 p-4">
                  <StudyHeatmap />
                </div>
              </motion.div>
            </div>

            {/* Right side - Dashboard sidebar */}
            <div className="col-span-12 lg:col-span-4 space-y-6">
              {/* Upcoming Deadlines */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <h2 className="text-[11px] font-semibold text-neutral-900 uppercase tracking-wider mb-3">Upcoming</h2>
                <div className="bg-white rounded-2xl border border-neutral-100/80 p-4 space-y-3">
                  {[
                    { label: 'Data Structures Quiz', date: 'Today', type: 'quiz' },
                    { label: 'Algorithms Revision', date: 'Tomorrow', type: 'revision' },
                    { label: 'Full Mock Test', date: 'Sat, Aug 2', type: 'test' },
                    { label: 'Progress Review', date: 'Sun, Aug 3', type: 'review' },
                  ].map((item, i) => (
                    <motion.div
                      key={item.label}
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.25 + i * 0.05, duration: 0.3 }}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-neutral-50 transition-colors cursor-pointer"
                    >
                      <div className={clsx(
                        'w-7 h-7 rounded-lg flex items-center justify-center',
                        item.type === 'quiz' && 'bg-purple-50 text-purple-600',
                        item.type === 'revision' && 'bg-amber-50 text-amber-600',
                        item.type === 'test' && 'bg-rose-50 text-rose-600',
                        item.type === 'review' && 'bg-blue-50 text-blue-600',
                      )}>
                        <FiCalendar className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium text-neutral-900 truncate">{item.label}</div>
                        <div className="text-[10px] text-neutral-400">{item.date}</div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Focus Areas */}
              {progress && progress.weak_topics?.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                >
                  <h2 className="text-[11px] font-semibold text-neutral-900 uppercase tracking-wider mb-3">Focus Areas</h2>
                  <div className="bg-white rounded-2xl border border-neutral-100/80 p-4 space-y-3">
                    {progress.weak_topics.slice(0, 4).map((t, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.35 + i * 0.05, duration: 0.3 }}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px] text-neutral-700">{t.topic || 'Topic'}</span>
                          <span className="text-[10px] text-neutral-400">{Math.round((t.score || 0) * 100)}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.round((t.score || 0) * 100)}%` }}
                            transition={{ duration: 0.8, delay: 0.4 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                            className="h-full rounded-full bg-neutral-900"
                          />
                        </div>
                      </motion.div>
                    ))}
                    <Link href="/progress" className="block text-[10px] text-neutral-400 hover:text-neutral-600 transition-colors text-center pt-1">
                      View full analytics
                    </Link>
                  </div>
                </motion.div>
              )}

              {/* Weekly Progress */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <h2 className="text-[11px] font-semibold text-neutral-900 uppercase tracking-wider mb-3">Weekly Trend</h2>
                <div className="bg-white rounded-2xl border border-neutral-100/80 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <div className="text-lg font-semibold text-neutral-900">
                        <AnimatedCounter value={Math.min(35, totalHours)} suffix="h" />
                      </div>
                      <div className="text-[10px] text-neutral-400">of 35h target</div>
                    </div>
                    <Sparkline data={[12, 18, 15, 22, 20, 25, totalHours]} height={28} width={60} />
                  </div>
                  <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, (totalHours / 35) * 100)}%` }}
                      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full bg-neutral-900"
                    />
                  </div>
                  <div className="flex items-center justify-between mt-2 text-[9px] text-neutral-400">
                    <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </AppLayout>
      <AICopilot />
    </NavShell>
  );
}
