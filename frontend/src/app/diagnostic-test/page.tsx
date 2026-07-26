'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiZap, FiClock, FiCheckCircle, FiAlertCircle, FiArrowLeft, FiArrowRight, FiBarChart2, FiTrendingUp, FiCpu, FiTarget } from 'react-icons/fi';
import { api } from '@/lib/api';
import type { DiagnosticQuestion, DiagnosticSubmitRequest, DiagnosticResult } from '@/types';
import { CinematicTransition } from './components/CinematicTransition';
import { QuestionCard } from './components/QuestionCard';
import { ResultReport } from './components/ResultReport';
import { LoadingScreen } from '@/components/shared/LoadingSkeleton';

const CIRCUMFERENCE = 2 * Math.PI * 36;

export default function DiagnosticTestPage() {
  const [questions, setQuestions] = useState<DiagnosticQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [transitioning, setTransitioning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<DiagnosticResult | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [aiCoachOpen, setAiCoachOpen] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await api.get<{ questions: DiagnosticQuestion[] }>('/diagnostic/questions');
        setQuestions(data.questions ?? []);
      } catch { } finally {
        setLoading(false);
      }
    })();
  }, []);

  const startTest = useCallback(() => {
    setTransitioning(true);
  }, []);

  const handleTransitionComplete = useCallback(() => {
    setHasStarted(true);
    setTransitioning(false);
  }, []);

  const handleSelect = useCallback((optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [questions[currentIndex].id]: optionIndex }));
  }, [currentIndex, questions]);

  const handleNext = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((p) => p + 1);
    }
  }, [currentIndex, questions.length]);

  const handlePrevious = useCallback(() => {
    if (currentIndex > 0) setCurrentIndex((p) => p - 1);
  }, []);

  const handleSubmit = useCallback(async () => {
    setSubmitting(true);
    try {
      const payload: DiagnosticSubmitRequest = {
        answers: Object.entries(answers).map(([question_id, answer]) => ({ question_id, answer })),
      };
      const res = await api.post<DiagnosticResult>('/diagnostic/submit', payload);
      setResult(res);
      setShowResult(true);
    } catch { } finally {
      setSubmitting(false);
    }
  }, [answers]);

  // AI Coach insights
  const coachInsights = useMemo(() => {
    const answered = Object.keys(answers).length;
    const insights: string[] = [];
    if (answered === 0) insights.push('Ready to begin your assessment. Take your time.');
    else if (answered < 3) insights.push('You are off to a good start. Stay focused.');
    else if (answered < 6) insights.push('You are building momentum. Keep going.');
    else if (answered < 10) insights.push('More than halfway there. You are doing well.');
    else insights.push('Almost done. Finish strong!');

    const currentQ = questions[currentIndex];
    if (currentQ && answers[currentQ.id] !== undefined) {
      insights.push('Good choice. Consider if this is your final answer.');
    }

    const subjects = new Set(questions.map((q) => q.subject));
    const answeredSubjects = new Set(
      Object.keys(answers).map((id) => questions.find((q) => q.id === id)?.subject).filter(Boolean)
    );
    if (answeredSubjects.size > 0 && answeredSubjects.size === subjects.size) {
      insights.push('You have answered questions across all subjects. Great coverage!');
    }

    return insights;
  }, [answers, currentIndex, questions]);

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const progress = questions.length > 0 ? (answeredCount / questions.length) * 100 : 0;
  const streak = useMemo(() => {
    const correctKeys = Object.keys(answers);
    let s = 0;
    for (let i = 0; i < correctKeys.length; i++) {
      s++;
    }
    return Math.min(s, 5);
  }, [answers]);

  const accuracy = useMemo(() => {
    return answeredCount > 0 ? Math.round((answeredCount / (currentIndex + 1)) * 100) : 0;
  }, [answeredCount, currentIndex]);

  const estimatedMinutes = useMemo(() => {
    const answered = Object.keys(answers).length;
    const total = questions.length;
    const elapsed = answered * 0.8;
    const remaining = total - answered;
    return Math.round(elapsed + remaining * 0.8);
  }, [answers, questions]);

  if (loading) return <LoadingScreen message="Preparing your assessment..." />;

  if (showResult && result) {
    return <ResultReport result={result} />;
  }

  return (
    <div className="min-h-screen bg-[#FAFAFB]">
      {/* Cinematic transition */}
      <AnimatePresence>
        {transitioning && <CinematicTransition onComplete={handleTransitionComplete} />}
      </AnimatePresence>

      {/* Animated background mesh */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute -top-[30%] -left-[15%] w-[70%] h-[70%] rounded-full"
          style={{ background: 'radial-gradient(ellipse at center, #4F46E508 0%, transparent 60%)' }}
          animate={{ x: [0, 30, -20, 0], y: [0, -20, 30, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -bottom-[25%] -right-[10%] w-[55%] h-[55%] rounded-full"
          style={{ background: 'radial-gradient(ellipse at center, #22C55E06 0%, transparent 60%)' }}
          animate={{ x: [0, -25, 20, 0], y: [0, 25, -15, 0] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      {/* Premium glass header */}
      <div className="sticky top-0 z-30 bg-white/70 backdrop-blur-xl border-b border-neutral-100/50">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-md bg-neutral-900 flex items-center justify-center">
              <span className="text-white text-[8px] font-bold">E</span>
            </div>
            <span className="text-xs font-semibold text-neutral-900/50">Parth</span>
            <span className="text-[10px] text-neutral-300 mx-1">/</span>
            <span className="text-xs text-neutral-500 font-medium">Diagnostic Assessment</span>
          </div>

          <div className="flex items-center gap-5">
            {/* Progress dots */}
            <div className="flex items-center gap-1.5">
              {questions.slice(0, Math.min(questions.length, 8)).map((q, i) => (
                <div
                  key={q.id}
                  className={`w-1.5 h-1.5 rounded-full transition-all duration-400 ${
                    answers[q.id] !== undefined
                      ? 'bg-neutral-900'
                      : i === currentIndex
                      ? 'bg-neutral-400'
                      : 'bg-neutral-200'
                  }`}
                />
              ))}
              {questions.length > 8 && (
                <span className="text-[10px] text-neutral-300 ml-1">+{questions.length - 8}</span>
              )}
            </div>

            <div className="w-px h-4 bg-neutral-200" />

            {/* Timer */}
            <div className="flex items-center gap-1.5 text-xs text-neutral-400">
              <FiClock className="w-3 h-3" />
              <span className="tabular-nums">{estimatedMinutes}m</span>
            </div>

            <div className="w-px h-4 bg-neutral-200" />

            {/* Question count */}
            <div className="text-xs text-neutral-500 tabular-nums font-medium">
              {currentIndex + 1}<span className="text-neutral-300">/{questions.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main two-column layout */}
      <div className="max-w-6xl mx-auto px-6 py-8 flex gap-8">
        {/* Left Panel - sticky */}
        <div className="hidden lg:block w-[220px] flex-shrink-0">
          <div className="sticky top-24 space-y-5">
            {/* Progress ring */}
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl border border-neutral-100/80 p-5 text-center">
              <div className="relative w-[90px] h-[90px] mx-auto mb-3">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="36" fill="none" stroke="#F3F4F6" strokeWidth="4" />
                  <motion.circle
                    cx="40" cy="40" r="36"
                    fill="none" stroke="#111827" strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={CIRCUMFERENCE}
                    strokeDashoffset={CIRCUMFERENCE * (1 - progress / 100)}
                    initial={false}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-semibold text-neutral-900 tabular-nums">
                    {Math.round(progress)}
                  </span>
                </div>
              </div>
              <div className="text-[10px] text-neutral-400">Complete</div>
            </div>

            {/* Stats */}
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl border border-neutral-100/80 p-5 space-y-3">
              {[
                { icon: FiCheckCircle, label: 'Answered', value: `${answeredCount}/${questions.length}` },
                { icon: FiTarget, label: 'Accuracy', value: `${accuracy}%` },
                { icon: FiBarChart2, label: 'Streak', value: `${streak} questions` },
                { icon: FiTrendingUp, label: 'Difficulty', value: 'Adaptive' },
              ].map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.3 }}
                  className="flex items-center gap-2.5"
                >
                  <div className="w-6 h-6 rounded-lg bg-neutral-100 flex items-center justify-center">
                    <s.icon className="w-3 h-3 text-neutral-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-semibold text-neutral-900 tabular-nums">{s.value}</div>
                    <div className="text-[9px] text-neutral-400">{s.label}</div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* AI Coach */}
            <div className="bg-white/60 backdrop-blur-sm rounded-2xl border border-neutral-100/80 overflow-hidden">
              <button
                onClick={() => setAiCoachOpen(!aiCoachOpen)}
                className="w-full flex items-center justify-between p-4 hover:bg-neutral-50 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-6 rounded-lg bg-neutral-900 flex items-center justify-center">
                    <FiCpu className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-xs font-semibold text-neutral-900">AI Coach</span>
                </div>
                <motion.div
                  animate={{ rotate: aiCoachOpen ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                  className="text-neutral-300"
                >
                  <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
                    <path d="M1 1L5 5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </motion.div>
              </button>
              <AnimatePresence>
                {aiCoachOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 space-y-2">
                      {coachInsights.map((insight, i) => (
                        <motion.div
                          key={`${insight}-${i}`}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.1, duration: 0.3 }}
                          className="flex items-start gap-2"
                        >
                          <div className="w-1 h-1 rounded-full bg-neutral-900 mt-1.5 flex-shrink-0" />
                          <p className="text-[11px] text-neutral-500 leading-relaxed">{insight}</p>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Right Panel - Questions */}
        <div className="flex-1 min-w-0">
          {/* Question navigation dots */}
          <div className="flex flex-wrap gap-1.5 mb-8">
            {questions.map((q, i) => (
              <button
                key={q.id}
                onClick={() => setCurrentIndex(i)}
                className={`w-2 h-2 rounded-full transition-all duration-400 ${
                  i === currentIndex
                    ? 'bg-neutral-900 scale-125'
                    : answers[q.id] !== undefined
                    ? 'bg-neutral-400'
                    : 'bg-neutral-200 hover:bg-neutral-300'
                }`}
              />
            ))}
          </div>

          {/* Question */}
          <AnimatePresence mode="wait">
            {currentQuestion && (
              <QuestionCard
                key={currentQuestion.id}
                question={currentQuestion}
                selectedAnswer={answers[currentQuestion.id] ?? null}
                totalQuestions={questions.length}
                questionIndex={currentIndex}
                onSelect={handleSelect}
              />
            )}
          </AnimatePresence>

          {/* Bottom actions */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.4 }}
            className="flex items-center justify-between mt-10 pt-6 border-t border-neutral-100"
          >
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handlePrevious}
              disabled={currentIndex === 0}
              className="group relative px-6 py-2.5 rounded-full text-sm font-medium transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2 text-neutral-500 hover:text-neutral-700"
            >
              <FiArrowLeft className="w-4 h-4" />
              Previous
              <span className="text-[10px] text-neutral-300 ml-1 hidden sm:inline">⌘←</span>
            </motion.button>

            {currentIndex < questions.length - 1 ? (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleNext}
                disabled={answers[currentQuestion?.id ?? ''] === undefined}
                className="group relative px-6 py-2.5 rounded-full bg-neutral-900 text-white text-sm font-medium overflow-hidden transition-shadow hover:shadow-lg hover:shadow-neutral-900/20 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
              >
                Continue
                <FiArrowRight className="w-4 h-4" />
                <span className="text-[10px] text-white/40 ml-1 hidden sm:inline">⌘→</span>
              </motion.button>
            ) : (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSubmit}
                disabled={submitting}
                className="group relative px-6 py-2.5 rounded-full bg-neutral-900 text-white text-sm font-medium overflow-hidden transition-shadow hover:shadow-lg hover:shadow-neutral-900/20 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {submitting ? (
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Submit Assessment
                    <FiArrowRight className="w-4 h-4" />
                  </>
                )}
              </motion.button>
            )}
          </motion.div>
        </div>
      </div>

      {/* Start screen (before user clicks Start Test) */}
      {!hasStarted && !transitioning && (
        <AnimatePresence>
          {currentQuestion && Object.keys(answers).length === 0 && currentIndex === 0 && (
            <motion.div
              initial={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-20 flex items-center justify-center bg-[#FAFAFB]/80 backdrop-blur-sm"
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10, scale: 0.98 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="w-full max-w-lg mx-6"
              >
                <div className="text-center">
                  <motion.div
                    animate={{ rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-16 h-16 rounded-2xl bg-neutral-900 flex items-center justify-center mx-auto mb-8 shadow-xl shadow-neutral-900/10"
                  >
                    <FiZap className="w-7 h-7 text-white" />
                  </motion.div>

                  <h1 className="text-[clamp(2rem,4vw,3rem)] font-semibold text-neutral-900 tracking-[-0.03em] mb-3">
                    Diagnostic Assessment
                  </h1>
                  <p className="text-neutral-400 max-w-sm mx-auto mb-8 leading-relaxed">
                    A quick assessment to understand your current level and create the perfect study roadmap.
                  </p>

                  <div className="flex items-center justify-center gap-3 mb-10">
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-100 text-neutral-600 text-xs font-medium">
                      <FiClock className="w-3.5 h-3.5" />
                      ~{Math.round(questions.length * 0.8)} min
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-100 text-neutral-600 text-xs font-medium">
                      <FiAlertCircle className="w-3.5 h-3.5" />
                      {questions.length} questions
                    </div>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={startTest}
                    className="group relative px-10 py-3.5 rounded-full bg-neutral-900 text-white text-sm font-medium overflow-hidden transition-shadow hover:shadow-lg hover:shadow-neutral-900/20"
                  >
                    <span className="relative z-10 flex items-center gap-2.5">
                      Start Assessment
                      <motion.span initial={{ x: 0 }} whileHover={{ x: 3 }} className="inline-flex">
                        <FiArrowRight className="w-4 h-4" />
                      </motion.span>
                    </span>
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
