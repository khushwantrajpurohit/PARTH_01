'use client';

import { motion } from 'framer-motion';
import { FiCheck } from 'react-icons/fi';
import type { DiagnosticQuestion } from '@/types';

const optionLabels = ['A', 'B', 'C', 'D'];

export function QuestionCard({
  question,
  selectedAnswer,
  totalQuestions,
  questionIndex,
  onSelect,
}: {
  question: DiagnosticQuestion;
  selectedAnswer: number | null;
  totalQuestions: number;
  questionIndex: number;
  onSelect: (index: number) => void;
}) {
  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-[640px] mx-auto"
    >
      {/* Subject tag */}
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
        className="flex items-center gap-3 mb-6"
      >
        <span className="text-[11px] font-medium text-neutral-400 uppercase tracking-[0.15em]">
          {question.subject}
        </span>
        <span className="text-[10px] text-neutral-300">/</span>
        <span className="text-[11px] text-neutral-300">{question.topic}</span>
      </motion.div>

      {/* Question */}
      <motion.h2
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="text-[clamp(1.3rem,2.5vw,1.8rem)] font-semibold text-neutral-900 leading-[1.35] tracking-[-0.02em] mb-8"
      >
        {question.question}
      </motion.h2>

      {/* Options */}
      <div className="space-y-3">
        {question.options.map((option, i) => {
          const isSelected = selectedAnswer === i;
          return (
            <motion.button
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.06, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              whileHover={{ scale: 1.01, y: -1 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => onSelect(i)}
              className={`w-full group relative flex items-start gap-4 p-4 rounded-2xl border text-left transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isSelected
                  ? 'border-neutral-900 bg-neutral-50 shadow-sm'
                  : 'border-neutral-100/80 bg-white/60 hover:border-neutral-200 hover:bg-white/80 hover:shadow-soft'
              }`}
            >
              {/* Option label */}
              <div
                className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center text-sm font-semibold transition-all duration-400 ${
                  isSelected
                    ? 'bg-neutral-900 text-white'
                    : 'bg-neutral-100 text-neutral-500 group-hover:bg-neutral-200'
                }`}
              >
                {optionLabels[i]}
              </div>

              {/* Option text */}
              <div className="flex-1 pt-1.5">
                <p
                  className={`text-sm leading-relaxed transition-colors duration-400 ${
                    isSelected ? 'text-neutral-900 font-medium' : 'text-neutral-600'
                  }`}
                >
                  {option}
                </p>
              </div>

              {/* Selected indicator */}
              <motion.div
                initial={false}
                animate={isSelected ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="absolute top-3 right-3"
              >
                <div className="w-5 h-5 rounded-full bg-neutral-900 flex items-center justify-center">
                  <FiCheck className="w-3 h-3 text-white" />
                </div>
              </motion.div>
            </motion.button>
          );
        })}
      </div>

      {/* Keyboard hints */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6, duration: 0.4 }}
        className="flex items-center gap-4 mt-6 text-[10px] text-neutral-300"
      >
        {optionLabels.map((l, i) => (
          <span key={l} className="flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded-md bg-neutral-100 text-neutral-400 font-medium text-[10px]">
              {l}
            </kbd>
            <span>{i + 1}</span>
          </span>
        ))}
      </motion.div>
    </motion.div>
  );
}
