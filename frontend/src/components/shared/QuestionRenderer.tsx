'use client';

import { motion } from 'framer-motion';
import { FiCheck, FiX } from 'react-icons/fi';
import clsx from 'clsx';

interface Question {
  id: string;
  question: string;
  options: string[];
  correct_answer?: number;
  explanation?: string;
}

interface QuestionRendererProps {
  question: Question;
  selectedAnswer: number | null;
  onSelect: (optionIndex: number) => void;
  showResult?: boolean;
  questionNumber?: number;
  totalQuestions?: number;
}

export function QuestionRenderer({
  question,
  selectedAnswer,
  onSelect,
  showResult = false,
  questionNumber,
  totalQuestions,
}: QuestionRendererProps) {
  const isCorrect = selectedAnswer === question.correct_answer;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      {questionNumber && totalQuestions && (
        <div className="flex items-center gap-2 mb-4">
          <span className="text-sm font-medium text-primary-600 bg-primary-50 px-3 py-1 rounded-full">
            Question {questionNumber} of {totalQuestions}
          </span>
        </div>
      )}

      <h3 className="text-lg font-semibold text-dark-800 mb-6 leading-relaxed">
        {question.question}
      </h3>

      <div className="space-y-3">
        {question.options.map((option, index) => {
          const isSelected = selectedAnswer === index;
          const isCorrectOption = showResult && index === question.correct_answer;
          const isWrongSelection = showResult && isSelected && !isCorrectOption;

          return (
            <motion.button
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => !showResult && onSelect(index)}
              disabled={showResult}
              className={clsx(
                'w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center gap-3',
                showResult && 'cursor-default',
                isSelected && !showResult && 'border-primary-500 bg-primary-50 shadow-md',
                !isSelected && !showResult && 'border-dark-200 bg-white hover:border-primary-300 hover:bg-primary-50/50',
                isCorrectOption && showResult && 'border-accent-500 bg-accent-50',
                isWrongSelection && showResult && 'border-red-400 bg-red-50',
                !isCorrectOption && !isWrongSelection && showResult && 'border-dark-200 bg-white/50 opacity-60'
              )}
            >
              <span
                className={clsx(
                  'shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold',
                  isSelected && !showResult && 'bg-primary-600 text-white',
                  !isSelected && !showResult && 'bg-dark-100 text-dark-600',
                  isCorrectOption && showResult && 'bg-accent-500 text-white',
                  isWrongSelection && showResult && 'bg-red-500 text-white',
                  !isCorrectOption && !isWrongSelection && showResult && 'bg-dark-100 text-dark-400'
                )}
              >
                {isCorrectOption && showResult ? (
                  <FiCheck className="w-4 h-4" />
                ) : isWrongSelection ? (
                  <FiX className="w-4 h-4" />
                ) : (
                  String.fromCharCode(65 + index)
                )}
              </span>
              <span className={clsx(
                'font-medium',
                showResult && isCorrectOption && 'text-accent-800',
                showResult && isWrongSelection && 'text-red-700',
                'text-dark-700'
              )}>
                {option}
              </span>
            </motion.button>
          );
        })}
      </div>

      {showResult && question.explanation && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className={clsx(
            'mt-4 p-4 rounded-xl border',
            isCorrect ? 'bg-accent-50 border-accent-200' : 'bg-red-50 border-red-200'
          )}
        >
          <p className="text-sm font-semibold mb-1 flex items-center gap-2">
            {isCorrect ? (
              <span className="text-accent-700">Correct!</span>
            ) : (
              <span className="text-red-700">Incorrect</span>
            )}
          </p>
          <p className="text-sm text-dark-600">{question.explanation}</p>
        </motion.div>
      )}
    </motion.div>
  );
}
