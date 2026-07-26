'use client';

import { motion } from 'framer-motion';
import { FiCheck } from 'react-icons/fi';

interface ExamData {
  name: string;
  fullName: string;
  icon: string;
  acceptance: string;
  duration: string;
  difficulty: string;
  description: string;
  color: string;
  accent: string;
}

export function FloatingExamCard({
  exam,
  index,
  selected,
  onSelect,
}: {
  exam: ExamData;
  index: number;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 + index * 0.08, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } }}
      whileTap={{ scale: 0.98 }}
      onClick={onSelect}
      className="relative group text-left w-full"
    >
      {/* Subtle hover glow */}
      <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 blur-2xl transition-opacity duration-500 bg-neutral-900/5" />

      <motion.div
        animate={{
          scale: selected ? 1.02 : 1,
        }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className={`relative p-6 rounded-2xl border transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          selected
            ? 'border-neutral-900/20 bg-neutral-900'
            : 'border-neutral-100/80 bg-white/50 backdrop-blur-sm hover:border-neutral-200/60 hover:bg-white/70 hover:shadow-md'
        }`}
      >
        {/* Selected checkmark */}
        <motion.div
          animate={selected ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1], delay: selected ? 0.1 : 0 }}
          className="absolute top-3 right-3 w-6 h-6 rounded-full bg-white flex items-center justify-center"
        >
          <FiCheck className="w-3.5 h-3.5 text-neutral-900" />
        </motion.div>

        {/* Icon */}
        <div className="mb-5">
          <motion.div
            animate={selected ? { scale: 1.1, backgroundColor: 'rgba(255,255,255,0.1)' } : { scale: 1, backgroundColor: 'rgba(0,0,0,0.04)' }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="w-12 h-12 rounded-xl flex items-center justify-center text-xl"
          >
            {exam.icon}
          </motion.div>
        </div>

        {/* Name */}
        <h3 className={`text-lg font-semibold mb-1.5 transition-colors duration-500 ${
          selected ? 'text-white' : 'text-neutral-900'
        }`}>
          {exam.name}
        </h3>
        <p className={`text-xs leading-relaxed mb-5 transition-colors duration-500 line-clamp-2 ${
          selected ? 'text-neutral-400' : 'text-neutral-400'
        }`}>
          {exam.description}
        </p>

        {/* Stats */}
        <div className="space-y-2">
          <div className={`flex items-center justify-between text-xs py-1.5 border-t transition-all duration-500 ${
            selected ? 'border-white/[0.06] text-neutral-400' : 'border-neutral-100 text-neutral-400'
          }`}>
            <span>Difficulty</span>
            <span className={`font-medium ${selected ? 'text-white' : 'text-neutral-900'}`}>
              {exam.difficulty}
            </span>
          </div>
          <div className={`flex items-center justify-between text-xs py-1.5 transition-all duration-500 ${
            selected ? 'text-neutral-400' : 'text-neutral-400'
          }`}>
            <span>Preparation</span>
            <span className={`font-medium ${selected ? 'text-white' : 'text-neutral-900'}`}>
              {exam.duration}
            </span>
          </div>
          <div className={`flex items-center justify-between text-xs py-1.5 transition-all duration-500 ${
            selected ? 'text-neutral-400' : 'text-neutral-400'
          }`}>
            <span>Competitors</span>
            <span className={`font-medium ${selected ? 'text-white' : 'text-neutral-900'}`}>
              {exam.acceptance}
            </span>
          </div>
        </div>
      </motion.div>
    </motion.button>
  );
}
