'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  FiAward,
  FiCheckCircle,
  FiXCircle,
  FiBarChart2,
  FiRefreshCw,
  FiChevronDown,
  FiChevronUp,
  FiArrowRight,
} from 'react-icons/fi';
import { QuestionRenderer } from '@/components/shared/QuestionRenderer';
import { CardSkeleton, ErrorToast } from '@/components/shared';
import type { QuizResult } from '@/types';
import clsx from 'clsx';

export default function QuizResultPage() {
  const params = useParams();
  const quizId = params.quizId as string;
  const [result, setResult] = useState<QuizResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedQuestions, setExpandedQuestions] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadResult();
  }, [quizId]);

  const loadResult = async () => {
    try {
      const saved = sessionStorage.getItem(`eduos_quiz_result_${quizId}`);
      if (!saved) throw new Error('Quiz result is unavailable. Please submit the quiz again.');
      setResult(JSON.parse(saved) as QuizResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load results');
    } finally {
      setLoading(false);
    }
  };

  const toggleQuestion = (id: string) => {
    setExpandedQuestions((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  if (loading) {
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <CardSkeleton />
        <div className="mt-6 space-y-4">{Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)}</div>
      </div>
    );
  }

  if (!result) return null;

  const correctCount = result.answers.filter((a) => a.is_correct).length;
  const incorrectCount = result.total - correctCount;

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-50 via-white to-primary-50/30">
      <ErrorToast message={error} onClose={() => setError(null)} />

      <div className="max-w-3xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="glass-card-solid p-8 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
              className="w-24 h-24 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center mx-auto mb-4 shadow-xl"
            >
              <FiAward className="w-12 h-12 text-white" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h1 className="text-4xl font-bold text-dark-900 mb-2">{Math.round(result.percentage)}%</h1>
              <p className="text-dark-500 mb-6">Score</p>
            </motion.div>

            <div className="flex justify-center gap-8 mb-6">
              <div className="text-center">
                <div className="flex items-center gap-2 text-accent-600">
                  <FiCheckCircle className="w-5 h-5" />
                  <span className="text-2xl font-bold">{correctCount}</span>
                </div>
                <p className="text-xs text-dark-400 mt-1">Correct</p>
              </div>
              <div className="text-center">
                <div className="flex items-center gap-2 text-red-500">
                  <FiXCircle className="w-5 h-5" />
                  <span className="text-2xl font-bold">{incorrectCount}</span>
                </div>
                <p className="text-xs text-dark-400 mt-1">Incorrect</p>
              </div>
              <div className="text-center">
                <div className="flex items-center gap-2 text-dark-500">
                  <FiBarChart2 className="w-5 h-5" />
                  <span className="text-2xl font-bold">{result.total}</span>
                </div>
                <p className="text-xs text-dark-400 mt-1">Total</p>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/progress" className="btn-primary flex items-center gap-2">
                <FiBarChart2 className="w-4 h-4" />
                View Progress
                <FiArrowRight className="w-4 h-4" />
              </Link>
              <Link href={`/quiz`} className="btn-secondary flex items-center gap-2">
                <FiRefreshCw className="w-4 h-4" />
                Retry Quiz
              </Link>
            </div>
          </div>

          <div className="glass-card-solid p-6">
            <h2 className="text-lg font-semibold text-dark-800 mb-4">Question Breakdown</h2>
            <div className="space-y-3">
              {result.questions.map((question, i) => {
                const answer = result.answers.find((a) => a.question_id === question.id);
                const isExpanded = expandedQuestions.has(question.id);

                return (
                  <motion.div
                    key={question.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className={clsx(
                      'rounded-xl border-2 overflow-hidden transition-all',
                      answer?.is_correct ? 'border-accent-200' : 'border-red-200'
                    )}
                  >
                    <button
                      onClick={() => toggleQuestion(question.id)}
                      className="w-full flex items-center justify-between p-4 text-left"
                    >
                      <div className="flex items-center gap-3">
                        {answer?.is_correct ? (
                          <FiCheckCircle className="w-5 h-5 text-accent-500 shrink-0" />
                        ) : (
                          <FiXCircle className="w-5 h-5 text-red-500 shrink-0" />
                        )}
                        <div>
                          <p className="text-sm font-medium text-dark-800">Question {i + 1}</p>
                          <p className="text-xs text-dark-400">{question.topic}</p>
                        </div>
                      </div>
                      {isExpanded ? (
                        <FiChevronUp className="w-4 h-4 text-dark-400" />
                      ) : (
                        <FiChevronDown className="w-4 h-4 text-dark-400" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="px-4 pb-4 border-t border-dark-100 pt-3">
                        <QuestionRenderer
                          question={question}
                          selectedAnswer={answer?.user_answer ?? null}
                          onSelect={() => {}}
                          showResult
                        />
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>

          <div className="glass-card-solid p-6">
            <h2 className="text-lg font-semibold text-dark-800 mb-4">Topic-wise Performance</h2>
            <div className="space-y-3">
              {result.topic_breakdown.map((topic, i) => (
                <div key={topic.topic}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-dark-600">{topic.topic}</span>
                    <span className="text-sm font-medium text-dark-700">{topic.score}/{topic.total}</span>
                  </div>
                  <div className="h-2 bg-dark-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(topic.score / topic.total) * 100}%` }}
                      transition={{ delay: i * 0.1 }}
                      className={clsx(
                        'h-full rounded-full',
                        topic.score === topic.total ? 'bg-accent-500' : topic.score > 0 ? 'bg-amber-500' : 'bg-red-400'
                      )}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
