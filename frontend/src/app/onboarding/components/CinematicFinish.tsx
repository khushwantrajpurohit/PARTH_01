'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const LOADING_STAGES = [
  { text: 'Analyzing your exam profile...', emoji: '🔍', duration: 800 },
  { text: 'Finding your strengths and weak areas...', emoji: '📊', duration: 700 },
  { text: 'Generating your personalized study plan...', emoji: '📝', duration: 900 },
  { text: 'Building revision schedule...', emoji: '🔄', duration: 600 },
  { text: 'Estimating your rank potential...', emoji: '🎯', duration: 800 },
  { text: 'Optimizing your daily timetable...', emoji: '⚡', duration: 700 },
  { text: 'Your roadmap is ready', emoji: '✅', duration: 500 },
];

const CONFETTI_COLORS = ['#4F46E5', '#22C55E', '#F59E0B', '#EC4899', '#6366F1', '#10B981'];

export function CinematicFinish({ done }: { done: boolean }) {
  const [stage, setStage] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showRoadmap, setShowRoadmap] = useState(false);
  const completed = stage >= LOADING_STAGES.length;

  useEffect(() => {
    if (stage >= LOADING_STAGES.length) return;
    const timer = setTimeout(() => setStage((p) => p + 1), LOADING_STAGES[stage].duration);
    return () => clearTimeout(timer);
  }, [stage]);

  useEffect(() => {
    if (completed) {
      const t = setTimeout(() => setShowConfetti(true), 300);
      const r = setTimeout(() => setShowRoadmap(true), 1000);
      return () => {
        clearTimeout(t);
        clearTimeout(r);
      };
    }
  }, [completed]);

  const particles = useMemo(
    () =>
      Array.from({ length: 50 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 2,
        duration: 2 + Math.random() * 3,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        size: 4 + Math.random() * 6,
        rotation: Math.random() * 360,
      })),
    []
  );

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
      {/* Zoom background */}
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: done ? 1 : 0.95, opacity: 1 }}
        transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-[#FAFAFB] via-[#F5F5F7] to-[#FAFAFB]" />
        <div className="absolute top-[-10%] left-[-5%] w-[50%] h-[50%] rounded-full bg-[#4F46E5]/[0.04] blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-[#22C55E]/[0.03] blur-[80px]" />
      </motion.div>

      {/* Center content */}
      <div className="relative z-10 text-center max-w-lg mx-auto px-6">
        {/* Logo */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="mb-8"
        >
          <div className="w-16 h-16 rounded-2xl bg-neutral-900 flex items-center justify-center mx-auto shadow-xl shadow-neutral-900/10">
            <span className="text-white text-2xl font-bold">E</span>
          </div>
        </motion.div>

        {!showRoadmap ? (
          <>
            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="text-[clamp(2rem,5vw,3rem)] font-semibold text-neutral-900 tracking-[-0.03em] mb-8"
            >
              Building your future
            </motion.h1>

            {/* Loading stages */}
            <div className="space-y-4">
              {LOADING_STAGES.map((s, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{
                    opacity: i <= stage ? 1 : 0.3,
                    x: i <= stage ? 0 : -5,
                  }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="flex items-center gap-3"
                >
                  <motion.div
                    animate={{
                      scale: i === stage ? [1, 1.2, 1] : 1,
                      opacity: i <= stage ? 1 : 0.2,
                    }}
                    transition={{
                      scale: { duration: 0.6, repeat: i === stage ? Infinity : 0, repeatDelay: 1 },
                    }}
                    className="w-5 h-5 flex items-center justify-center"
                  >
                    {i < stage ? (
                      <span className="text-sm">{s.emoji}</span>
                    ) : i === stage ? (
                      <div className="w-4 h-4 border-2 border-neutral-900/20 border-t-neutral-900 rounded-full animate-spin" />
                    ) : (
                      <div className="w-1.5 h-1.5 rounded-full bg-neutral-300" />
                    )}
                  </motion.div>
                  <span
                    className={`text-sm transition-colors duration-500 ${
                      i <= stage ? 'text-neutral-900' : 'text-neutral-300'
                    }`}
                  >
                    {s.text}
                  </span>
                  {i < stage && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="ml-auto text-xs text-neutral-400"
                    >
                      ✓
                    </motion.span>
                  )}
                </motion.div>
              ))}
            </div>

            {/* Progress bar */}
            <div className="mt-8 w-full h-1 bg-neutral-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: `${(stage / (LOADING_STAGES.length - 1)) * 100}%` }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-neutral-900"
              />
            </div>
          </>
        ) : (
          <>
            {/* Confetti */}
            {showConfetti && (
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
                      rotate: p.rotation,
                    }}
                    animate={{
                      y: [0, window.innerHeight + 100],
                      x: [0, (Math.random() - 0.5) * 200],
                      rotate: [0, 720],
                      opacity: [1, 0.8, 0],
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

            {/* Roadmap ready */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              <motion.h2
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="text-[clamp(2rem,5vw,3rem)] font-semibold text-neutral-900 tracking-[-0.03em] mb-3"
              >
                Your roadmap is ready
              </motion.h2>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="text-neutral-400 mb-8"
              >
                We have built a personalized study plan based on your goals.
              </motion.p>

              {/* Preview cards */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                className="space-y-3 mb-8"
              >
                {[
                  { label: 'Total Study Hours', value: '~620 hours' },
                  { label: 'Topics to Cover', value: '48 topics' },
                  { label: 'Estimated Rank', value: 'Within your target range' },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between px-5 py-3 rounded-xl bg-white/60 backdrop-blur-sm border border-white/20"
                  >
                    <span className="text-sm text-neutral-500">{item.label}</span>
                    <span className="text-sm font-semibold text-neutral-900">{item.value}</span>
                  </div>
                ))}
              </motion.div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8, duration: 0.6 }}
                className="text-xs text-neutral-400"
              >
                Redirecting to your diagnostic test...
              </motion.p>

              {/* Pulse dots */}
              <div className="flex justify-center gap-1.5 mt-4">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0.3 }}
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                    className="w-1.5 h-1.5 rounded-full bg-neutral-900"
                  />
                ))}
              </div>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
}
