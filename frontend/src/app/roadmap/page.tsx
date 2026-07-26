'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiMap, FiCheckCircle, FiCircle, FiChevronDown, FiCalendar, FiClock,
  FiTarget, FiBookOpen, FiAward, FiTrendingUp, FiChevronLeft, FiChevronRight,
} from 'react-icons/fi';
import { NavShell } from '@/components/shared/NavShell';
import { AppLayout } from '@/components/shared/AppLayout';
import { AICopilot } from '@/components/premium/AICopilot';
import { AnimatedCounter } from '@/components/premium/AnimatedCounter';
import { MiniRing } from '@/components/premium/MasteryRing';

const phases = [
  {
    title: 'Foundation',
    subtitle: 'Build strong fundamentals',
    weeks: 'Weeks 1-4',
    range: { start: 1, end: 4 },
    topics: [
      { name: 'Discrete Mathematics', done: true, hours: 12, color: 'bg-blue-500' },
      { name: 'Digital Logic', done: true, hours: 8, color: 'bg-teal-500' },
      { name: 'Programming & Data Structures', done: true, hours: 16, color: 'bg-purple-500' },
      { name: 'Computer Organization', done: false, hours: 10, color: 'bg-amber-500' },
    ],
  },
  {
    title: 'Core CS',
    subtitle: 'Master the core subjects',
    weeks: 'Weeks 5-12',
    range: { start: 5, end: 12 },
    topics: [
      { name: 'Operating Systems', done: true, hours: 14, color: 'bg-emerald-500' },
      { name: 'DBMS', done: false, hours: 12, color: 'bg-rose-500' },
      { name: 'Computer Networks', done: false, hours: 10, color: 'bg-cyan-500' },
      { name: 'Algorithms', done: false, hours: 16, color: 'bg-orange-500' },
    ],
  },
  {
    title: 'Advanced Topics',
    subtitle: 'Tackle high-weightage areas',
    weeks: 'Weeks 13-18',
    range: { start: 13, end: 18 },
    topics: [
      { name: 'Theory of Computation', done: false, hours: 10, color: 'bg-indigo-500' },
      { name: 'Compiler Design', done: false, hours: 8, color: 'bg-pink-500' },
      { name: 'Software Engineering', done: false, hours: 6, color: 'bg-lime-500' },
    ],
  },
  {
    title: 'Revision & Mocks',
    subtitle: 'Full-length mocks & targeted revision',
    weeks: 'Weeks 19-24',
    range: { start: 19, end: 24 },
    topics: [
      { name: 'Full Syllabus Revision', done: false, hours: 20, color: 'bg-violet-500' },
      { name: 'Mock Tests (10 tests)', done: false, hours: 20, color: 'bg-fuchsia-500' },
      { name: 'Weak Topic Focus', done: false, hours: 12, color: 'bg-sky-500' },
    ],
  },
];

const weeks = Array.from({ length: 24 }, (_, i) => i + 1);

const overallTopics = phases.flatMap((p) => p.topics);
const completedCount = overallTopics.filter((t) => t.done).length;
const totalCount = overallTopics.length;
const totalHours = overallTopics.reduce((s, t) => s + t.hours, 0);

export default function RoadmapPage() {
  const [expandedPhase, setExpandedPhase] = useState<number>(0);
  const [activeWeek, setActiveWeek] = useState(3);

  return (
    <NavShell>
      <AppLayout>
        <div className="space-y-6">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center justify-between"
          >
            <div>
              <h1 className="text-base font-semibold text-neutral-900">Roadmap</h1>
              <p className="text-xs text-neutral-400 mt-0.5">24-week GATE preparation plan</p>
            </div>
            <button className="text-xs text-neutral-600 bg-neutral-100 hover:bg-neutral-200 px-3 py-1.5 rounded-lg transition-colors">
              Adjust Plan
            </button>
          </motion.div>

          {/* Stats row */}
          <div className="grid grid-cols-12 gap-4">
            {[
              { icon: FiTarget, label: 'Completion', value: Math.round((completedCount / totalCount) * 100), suffix: '%', color: 'bg-blue-50 text-blue-600' },
              { icon: FiBookOpen, label: 'Topics', value: completedCount, suffix: ` / ${totalCount}`, color: 'bg-emerald-50 text-emerald-600' },
              { icon: FiClock, label: 'Study Hours', value: totalHours, suffix: 'h', color: 'bg-purple-50 text-purple-600' },
              { icon: FiCalendar, label: 'Weeks Left', value: 24 - activeWeek, suffix: '', color: 'bg-amber-50 text-amber-600' },
            ].map((s, i) => (
              <div key={s.label} className="col-span-6 lg:col-span-3">
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 + i * 0.03, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="bg-white rounded-2xl border border-neutral-100/80 p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg ${s.color} flex items-center justify-center`}>
                      <s.icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-lg font-semibold text-neutral-900">
                        <AnimatedCounter value={s.value} suffix={s.suffix} />
                      </div>
                      <div className="text-[11px] text-neutral-400">{s.label}</div>
                    </div>
                  </div>
                </motion.div>
              </div>
            ))}
          </div>

          {/* Timeline Week Scrubber */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white rounded-2xl border border-neutral-100/80 p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">Timeline</div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setActiveWeek(Math.max(1, activeWeek - 1))}
                  className="w-6 h-6 rounded-md bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center transition-colors"
                >
                  <FiChevronLeft className="w-3 h-3 text-neutral-500" />
                </button>
                <span className="text-xs font-medium text-neutral-900 w-16 text-center">Week {activeWeek}</span>
                <button
                  onClick={() => setActiveWeek(Math.min(24, activeWeek + 1))}
                  className="w-6 h-6 rounded-md bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center transition-colors"
                >
                  <FiChevronRight className="w-3 h-3 text-neutral-500" />
                </button>
              </div>
            </div>
            <div className="relative">
              <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(activeWeek / 24) * 100}%` }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full rounded-full bg-neutral-900"
                />
              </div>
              <div className="flex justify-between mt-2">
                {weeks.filter((w) => w % 4 === 0 || w === 1 || w === 24).map((w) => (
                  <button
                    key={w}
                    onClick={() => setActiveWeek(w)}
                    className={`text-[9px] font-medium transition-colors ${
                      w === activeWeek ? 'text-neutral-900' : 'text-neutral-400 hover:text-neutral-600'
                    }`}
                  >
                    W{w}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Phase Cards */}
          <div className="grid grid-cols-12 gap-4">
            {phases.map((phase, pIdx) => {
              const phaseProgress = phase.topics.filter((t) => t.done).length / phase.topics.length;
              const isExpanded = expandedPhase === pIdx;
              const isActive = activeWeek >= phase.range.start && activeWeek <= phase.range.end;

              return (
                <motion.div
                  key={phase.title}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.13 + pIdx * 0.04, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className={`col-span-12 md:col-span-6 ${isExpanded ? 'md:col-span-12' : ''}`}
                >
                  <motion.div
                    layout
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className={`bg-white rounded-2xl border transition-all ${
                      isActive ? 'border-neutral-300/60' : 'border-neutral-100/80'
                    } overflow-hidden`}
                  >
                    <button
                      onClick={() => setExpandedPhase(isExpanded ? -1 : pIdx)}
                      className="w-full text-left p-4"
                    >
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <MiniRing percentage={Math.round(phaseProgress * 100)} size={44} strokeWidth={4} />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-[10px] font-bold text-neutral-900">{pIdx + 1}</span>
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h2 className="text-sm font-semibold text-neutral-900">{phase.title}</h2>
                            {isActive && (
                              <span className="text-[9px] bg-neutral-900 text-white px-1.5 py-0.5 rounded-full font-medium">Current</span>
                            )}
                          </div>
                          <p className="text-xs text-neutral-400 mt-0.5">{phase.weeks} &middot; {phase.subtitle}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-right">
                            <div className="text-xs font-semibold text-neutral-900">{Math.round(phaseProgress * 100)}%</div>
                            <div className="text-[9px] text-neutral-400">done</div>
                          </div>
                          <motion.div
                            animate={{ rotate: isExpanded ? 180 : 0 }}
                            transition={{ duration: 0.3 }}
                          >
                            <FiChevronDown className="w-4 h-4 text-neutral-300" />
                          </motion.div>
                        </div>
                      </div>
                      <div className="w-full h-1 bg-neutral-100 rounded-full overflow-hidden mt-3">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${phaseProgress * 100}%` }}
                          transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                          className="h-full rounded-full bg-neutral-900"
                        />
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        >
                          <div className="border-t border-neutral-100 mx-4" />
                          <div className="p-4 pt-0">
                            <div className="mt-4 space-y-1">
                              {phase.topics.map((topic, tIdx) => (
                                <motion.div
                                  key={topic.name}
                                  initial={{ opacity: 0, x: -6 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: tIdx * 0.04, duration: 0.3 }}
                                  className="flex items-center justify-between py-2.5 px-3 rounded-xl hover:bg-neutral-50 transition-colors group"
                                >
                                  <div className="flex items-center gap-3">
                                    <div className={`w-2 h-2 rounded-full ${topic.color} ${topic.done ? 'opacity-100' : 'opacity-40'}`} />
                                    <span className={`text-xs ${topic.done ? 'text-neutral-400 line-through' : 'text-neutral-700'}`}>
                                      {topic.name}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] text-neutral-400">{topic.hours}h</span>
                                    {topic.done ? (
                                      <FiCheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                                    ) : (
                                      <FiCircle className="w-3.5 h-3.5 text-neutral-200 group-hover:text-neutral-300 transition-colors" />
                                    )}
                                  </div>
                                </motion.div>
                              ))}
                            </div>
                            <div className="flex items-center gap-3 mt-4 pt-3 border-t border-neutral-100">
                              <div className="flex items-center gap-1 text-[10px] text-neutral-400">
                                <FiClock className="w-3 h-3" />
                                <span>{phase.topics.reduce((s, t) => s + t.hours, 0)}h total</span>
                              </div>
                              <div className="flex items-center gap-1 text-[10px] text-neutral-400">
                                <FiTarget className="w-3 h-3" />
                                <span>{phase.topics.length} topics</span>
                              </div>
                              {phaseProgress < 1 && (
                                <button className="ml-auto text-[10px] font-medium text-neutral-900 hover:text-neutral-700 transition-colors">
                                  Start W{phase.range.start} →
                                </button>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>

          {/* AI Recommendation */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="bg-white rounded-2xl border border-neutral-100/80 p-4 flex items-center gap-4">
              <div className="w-9 h-9 rounded-xl bg-neutral-100 flex items-center justify-center flex-shrink-0">
                <FiAward className="w-4 h-4 text-neutral-600" />
              </div>
              <div className="flex-1">
                <div className="text-xs font-semibold text-neutral-900">AI Recommendation</div>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  Focus on <strong>Computer Networks</strong> this week. High-weightage subject with 65% mastery.
                </p>
              </div>
              <button className="text-[11px] text-neutral-900 font-medium bg-neutral-100 hover:bg-neutral-200 px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap">
                View Details
              </button>
            </div>
          </motion.div>
        </div>
      </AppLayout>
      <AICopilot />
    </NavShell>
  );
}
