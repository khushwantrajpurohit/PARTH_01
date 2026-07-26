'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  FiHelpCircle,
  FiClock,
  FiAlertCircle,
  FiArrowLeft,
  FiChevronLeft,
  FiChevronRight,
  FiSend,
} from 'react-icons/fi';
import { QuestionRenderer } from '@/components/shared/QuestionRenderer';
import { ErrorToast } from '@/components/shared/ErrorToast';
import { LoadingScreen } from '@/components/shared/LoadingSkeleton';
import { api } from '@/lib/api';
import type { Quiz, QuizResult, QuizSubmitRequest } from '@/types';

export default function QuizPage() {
  const params = useParams();
  const router = useRouter();
  const quizId = params.quizId as string;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);

  useEffect(() => {
    api.get<Quiz>(`/quiz/${quizId}`)
      .then((data) => {
        setQuiz(data);
        setTimeLeft(data.time_limit_minutes * 60);
      })
      .catch(() => setError('Failed to load quiz. Please generate a new one.'))
      .finally(() => setLoading(false));
  }, [quizId]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const handleSelect = (optionIndex: number) => {
    if (!quiz) return;
    setAnswers((prev) => ({ ...prev, [quiz.questions[currentIndex].id]: optionIndex }));
  };

  const handleSubmit = async () => {
    if (!quiz) return;
    setSubmitting(true);
    setError(null);
    try {
      const payload: QuizSubmitRequest = {
        answers: Object.entries(answers).map(([question_id, answer]) => ({
          question_id,
          answer,
        })),
      };
      const result = await api.post<QuizResult>(`/quiz/${quizId}/submit`, payload);
      sessionStorage.setItem(`eduos_quiz_result_${quizId}`, JSON.stringify(result));
      router.push(`/quiz/${quizId}/result`);
    } catch (err) {
      setError('Failed to submit quiz');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingScreen message="Loading quiz..." />;
  if (!quiz) return null;

  const currentQuestion = quiz.questions[currentIndex];
  const progress = (Object.keys(answers).length / quiz.questions.length) * 100;
  const timePercentage = (timeLeft / (quiz.time_limit_minutes * 60)) * 100;
  const isTimeLow = timeLeft < 60;

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-50 via-white to-primary-50/30">
      <ErrorToast message={error} onClose={() => setError(null)} />

      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <Link href="/dashboard" className="btn-ghost p-2">
            <FiArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-2">
            <FiHelpCircle className="w-5 h-5 text-primary-600" />
            <h1 className="text-lg font-semibold text-dark-800">{quiz.title}</h1>
          </div>
          <div className="flex items-center gap-2">
            <FiClock className={`w-4 h-4 ${isTimeLow ? 'text-red-500' : 'text-dark-400'}`} />
            <span className={`text-sm font-mono font-semibold ${isTimeLow ? 'text-red-500' : 'text-dark-600'}`}>
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>

        <div className="mb-6 space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-dark-500">Progress</span>
            <span className="font-medium text-primary-600">
              {Object.keys(answers).length}/{quiz.questions.length} answered
            </span>
          </div>
          <div className="h-2.5 bg-dark-100 rounded-full overflow-hidden">
            <motion.div
              animate={{ width: `${progress}%` }}
              className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full"
            />
          </div>
          <div className="h-1 bg-dark-100 rounded-full overflow-hidden">
            <motion.div
              animate={{ width: `${timePercentage}%` }}
              className={`h-full rounded-full transition-colors ${isTimeLow ? 'bg-red-500' : 'bg-dark-300'}`}
            />
          </div>
        </div>

        <div className="glass-card-solid p-6 md:p-8 mb-6">
          <QuestionRenderer
            question={currentQuestion}
            selectedAnswer={answers[currentQuestion.id] ?? null}
            onSelect={handleSelect}
            questionNumber={currentIndex + 1}
            totalQuestions={quiz.questions.length}
          />
        </div>

        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
            disabled={currentIndex === 0}
            className="btn-secondary flex items-center gap-2 disabled:opacity-30"
          >
            <FiChevronLeft className="w-4 h-4" />
            Previous
          </button>

          <div className="flex items-center gap-2">
            {quiz.questions.map((q, i) => (
              <button
                key={q.id}
                onClick={() => setCurrentIndex(i)}
                className={`w-8 h-8 rounded-lg text-xs font-medium transition-all ${
                  i === currentIndex
                    ? 'bg-primary-600 text-white shadow-md scale-110'
                    : answers[q.id] !== undefined
                    ? 'bg-accent-100 text-accent-700'
                    : 'bg-dark-100 text-dark-500'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          {currentIndex < quiz.questions.length - 1 ? (
            <button
              onClick={() => setCurrentIndex(currentIndex + 1)}
              disabled={answers[currentQuestion.id] === undefined}
              className="btn-primary flex items-center gap-2 disabled:opacity-30"
            >
              Next
              <FiChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleSubmit}
              disabled={submitting}
              className="btn-primary flex items-center gap-2"
            >
              {submitting ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Submit
                  <FiSend className="w-4 h-4" />
                </>
              )}
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
}
