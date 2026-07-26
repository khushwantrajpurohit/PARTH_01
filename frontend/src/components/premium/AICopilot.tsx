'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCpu, FiTarget, FiTrendingUp, FiClock, FiAward, FiAlertCircle, FiX } from 'react-icons/fi';

const insights = [
  { icon: FiTarget, text: 'Focus on Data Structures — your weakest subject at 65%' },
  { icon: FiTrendingUp, text: 'You improved 12% this week. Keep the momentum.' },
  { icon: FiClock, text: '148 days until GATE 2025. Stay on track.' },
  { icon: FiAward, text: 'Predicted AIR: Top 500 with current pace.' },
  { icon: FiAlertCircle, text: 'Revision due: Binary Search Trees' },
];

export function AICopilot() {
  const [open, setOpen] = useState(true);

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="w-72 rounded-2xl bg-white border border-neutral-100/80 shadow-elevated overflow-hidden"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-neutral-900 flex items-center justify-center">
                  <FiCpu className="w-3 h-3 text-white" />
                </div>
                <span className="text-xs font-semibold text-neutral-900">AI Copilot</span>
              </div>
              <button onClick={() => setOpen(false)} className="text-neutral-300 hover:text-neutral-500 transition-colors">
                <FiX className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              {insights.map((insight, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.3 }}
                  className="flex items-start gap-2.5"
                >
                  <div className="w-5 h-5 rounded-lg bg-neutral-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <insight.icon className="w-3 h-3 text-neutral-500" />
                  </div>
                  <p className="text-[11px] text-neutral-500 leading-relaxed">{insight.text}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(!open)}
        className="w-11 h-11 rounded-full bg-neutral-900 shadow-lg flex items-center justify-center"
      >
        <FiCpu className="w-4 h-4 text-white" />
      </motion.button>
    </div>
  );
}
