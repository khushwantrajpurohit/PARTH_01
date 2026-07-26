'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiZap } from 'react-icons/fi';

const stages = [
  'Preparing your assessment...',
  'Calibrating difficulty...',
  'Loading questions...',
  'Analyzing subject coverage...',
  'Almost ready...',
];

export function CinematicTransition({ onComplete }: { onComplete: () => void }) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (stage >= stages.length) {
      const t = setTimeout(onComplete, 400);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setStage((p) => p + 1), 700 + Math.random() * 600);
    return () => clearTimeout(t);
  }, [stage, onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#FAFAFB]">
      {/* Background blur layers */}
      <div className="absolute inset-0 backdrop-blur-sm" />
      <div className="absolute inset-0 bg-gradient-to-b from-white/50 via-transparent to-white/50" />

      <div className="relative z-10 text-center max-w-sm mx-auto px-6">
        {/* Animated logo */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-8"
        >
          <div className="w-16 h-16 rounded-2xl bg-neutral-900 flex items-center justify-center mx-auto shadow-xl shadow-neutral-900/10">
            <FiZap className="w-7 h-7 text-white" />
          </div>
        </motion.div>

        {/* Loading stages */}
        <div className="space-y-4 mb-8">
          {stages.map((s, i) => (
            <motion.div
              key={s}
              initial={{ opacity: 0, x: -12 }}
              animate={{
                opacity: i <= stage ? 1 : 0.15,
                x: i <= stage ? 0 : -4,
              }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-3"
            >
              <motion.div
                animate={
                  i < stage
                    ? { scale: [1, 1.2, 1], opacity: 1 }
                    : i === stage
                    ? { opacity: 1 }
                    : { opacity: 0.2 }
                }
                transition={{ duration: 0.3 }}
                className="w-5 h-5 flex items-center justify-center"
              >
                {i < stage ? (
                  <span className="text-xs">✓</span>
                ) : i === stage ? (
                  <div className="w-3.5 h-3.5 border-2 border-neutral-900/20 border-t-neutral-900 rounded-full animate-spin" />
                ) : (
                  <div className="w-1.5 h-1.5 rounded-full bg-neutral-300" />
                )}
              </motion.div>
              <span
                className={`text-sm transition-colors duration-500 ${
                  i <= stage ? 'text-neutral-900' : 'text-neutral-300'
                }`}
              >
                {s}
              </span>
            </motion.div>
          ))}
        </div>

        {/* Progress bar */}
        <div className="w-full h-[2px] bg-neutral-100 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: `${(stage / (stages.length - 1)) * 100}%` }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="h-full rounded-full bg-neutral-900"
          />
        </div>
      </div>
    </div>
  );
}
