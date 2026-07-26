'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlay, FiCheck, FiX, FiClock, FiBarChart2, FiRefreshCw, FiAlertCircle, FiTarget, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { api } from '@/lib/api';
import type { GateTestGenerateResponse, GateTestSubmitResponse } from '@/types';

type Stage = 'config' | 'test' | 'result';

export default function GateTestPage() {
  const [stage, setStage] = useState<Stage>('config');
  const [numQuestions, setNumQuestions] = useState(25);
  const [easyPct, setEasyPct] = useState(30);
  const [mediumPct, setMediumPct] = useState(40);
  const [hardPct, setHardPct] = useState(30);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [test, setTest] = useState<GateTestGenerateResponse | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentQ, setCurrentQ] = useState(0);
  const [result, setResult] = useState<GateTestSubmitResponse | null>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.post<GateTestGenerateResponse>('/gate-test/generate', {
        num_questions: numQuestions,
        easy_percent: easyPct,
        medium_percent: mediumPct,
        hard_percent: hardPct,
      });
      setTest(res);
      setAnswers({});
      setCurrentQ(0);
      setStage('test');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate test');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionId: string, optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmit = useCallback(async () => {
    if (!test) return;
    setLoading(true);
    try {
      const answerList = Object.entries(answers).map(([question_id, selected_option]) => ({
        question_id,
        selected_option,
      }));
      const res = await api.post<GateTestSubmitResponse>('/gate-test/submit', {
        test_id: test.test_id,
        answers: answerList,
      });
      setResult(res);
      setStage('result');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit test');
    } finally {
      setLoading(false);
    }
  }, [test, answers]);

  const answeredCount = Object.keys(answers).length;

  return (
    <div className="min-h-screen bg-dark-50">
      <AnimatePresence mode="wait">
        {stage === 'config' && (
          <motion.div key="config" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="max-w-2xl mx-auto px-6 py-16">
            <div className="text-center mb-12">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center mx-auto mb-6 shadow-xl shadow-primary-500/20">
                <FiTarget className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-dark-900">GATE Practice Test</h1>
              <p className="text-dark-500 mt-2">Random questions from the real PYQ bank with customizable difficulty mix</p>
            </div>

            {error && (
              <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-3">
                <FiAlertCircle className="w-5 h-5 flex-shrink-0" />
                {error}
              </div>
            )}

            <div className="glass-card-solid p-8 space-y-6">
              <div>
                <label className="text-sm font-medium text-dark-700">Number of Questions</label>
                <input type="range" min={5} max={50} value={numQuestions} onChange={(e) => setNumQuestions(Number(e.target.value))} className="w-full mt-2 accent-primary-600" />
                <div className="flex justify-between text-xs text-dark-400 mt-1">
                  <span>5</span>
                  <span className="text-primary-600 font-semibold">{numQuestions}</span>
                  <span>50</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'Easy', value: easyPct, set: setEasyPct, color: 'text-green-600', bg: 'bg-green-50' },
                  { label: 'Medium', value: mediumPct, set: setMediumPct, color: 'text-amber-600', bg: 'bg-amber-50' },
                  { label: 'Hard', value: hardPct, set: setHardPct, color: 'text-red-600', bg: 'bg-red-50' },
                ].map(({ label, value, set, color, bg }) => (
                  <div key={label} className="text-center">
                    <div className={`text-2xl font-bold ${color} mb-1`}>{value}%</div>
                    <div className="text-xs text-dark-400 mb-2">{label}</div>
                    <input type="range" min={0} max={100} value={value} onChange={(e) => set(Number(e.target.value))} className="w-full accent-primary-600" />
                  </div>
                ))}
              </div>

              <motion.button
                onClick={handleGenerate}
                disabled={loading}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="btn-primary w-full flex items-center justify-center gap-2 py-4 text-lg"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <FiPlay className="w-5 h-5" />
                    Start Test
                  </>
                )}
              </motion.button>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-4 text-center">
              <div className="glass-card p-4">
                <div className="text-sm text-dark-400">Questions</div>
                <div className="text-lg font-bold text-dark-900">9,000+</div>
              </div>
              <div className="glass-card p-4">
                <div className="text-sm text-dark-400">Subjects</div>
                <div className="text-lg font-bold text-dark-900">12</div>
              </div>
              <div className="glass-card p-4">
                <div className="text-sm text-dark-400">Difficulty</div>
                <div className="text-lg font-bold text-dark-900">Adaptive</div>
              </div>
            </div>
          </motion.div>
        )}

        {stage === 'test' && test && (
          <motion.div key="test" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-3xl mx-auto px-6 py-8">
            {/* Progress bar */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-dark-500">Question {currentQ + 1} of {test.questions.length}</span>
                <span className="text-sm text-dark-500">{answeredCount}/{test.questions.length} answered</span>
              </div>
              <div className="w-full h-2 bg-dark-200 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-300" style={{ width: `${((currentQ + 1) / test.questions.length) * 100}%` }} />
              </div>
            </div>

            {/* Difficulty badge */}
            <div className="flex items-center gap-3 mb-6">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                test.questions[currentQ].difficulty === 'easy' ? 'bg-green-50 text-green-700 border border-green-200' :
                test.questions[currentQ].difficulty === 'hard' ? 'bg-red-50 text-red-700 border border-red-200' :
                'bg-amber-50 text-amber-700 border border-amber-200'
              }`}>
                {test.questions[currentQ].difficulty}
              </span>
              <span className="text-xs text-dark-400">{test.questions[currentQ].subject} / {test.questions[currentQ].topic}</span>
            </div>

            {/* Question */}
            <div className="glass-card-solid p-8 mb-6">
              <h2 className="text-lg font-semibold text-dark-900 mb-6">{test.questions[currentQ].question_text}</h2>
              <div className="space-y-3">
                {test.questions[currentQ].options.map((opt, oi) => {
                  const isSelected = answers[test.questions[currentQ].id] === oi;
                  return (
                    <motion.button
                      key={oi}
                      onClick={() => handleAnswer(test.questions[currentQ].id, oi)}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                        isSelected
                          ? 'border-primary-500 bg-primary-50 text-dark-900'
                          : 'border-dark-200 bg-white hover:border-primary-300 text-dark-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-semibold ${
                          isSelected ? 'bg-primary-500 text-white' : 'bg-dark-100 text-dark-500'
                        }`}>
                          {String.fromCharCode(65 + oi)}
                        </div>
                        <span className="font-medium">{opt}</span>
                        {isSelected && <FiCheck className="ml-auto w-5 h-5 text-primary-600" />}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => setCurrentQ(Math.max(0, currentQ - 1))}
                disabled={currentQ === 0}
                className="btn-ghost flex items-center gap-2 disabled:opacity-30"
              >
                <FiChevronLeft className="w-4 h-4" /> Previous
              </button>

              <div className="flex gap-2">
                {currentQ > 0 && (
                  <motion.button
                    onClick={handleSubmit}
                    disabled={loading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="btn-secondary text-sm flex items-center gap-2"
                  >
                    <FiX className="w-4 h-4" /> Finish Test
                  </motion.button>
                )}
                {currentQ < test.questions.length - 1 ? (
                  <button
                    onClick={() => setCurrentQ(currentQ + 1)}
                    className="btn-primary flex items-center gap-2"
                  >
                    Next <FiChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <motion.button
                    onClick={handleSubmit}
                    disabled={loading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="btn-primary flex items-center gap-2"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <><FiCheck className="w-5 h-5" /> Submit Test</>
                    )}
                  </motion.button>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {stage === 'result' && result && (
          <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto px-6 py-12">
            {/* Score card */}
            <div className="glass-card-solid p-8 text-center mb-8">
              <div className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center" style={{
                background: `conic-gradient(#6366f1 ${result.percentage}%, #e5e7eb ${result.percentage}% 100%)`,
              }}>
                <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center">
                  <span className="text-2xl font-bold text-dark-900">{result.percentage}%</span>
                </div>
              </div>
              <h2 className="text-2xl font-bold text-dark-900 mb-2">Test Complete!</h2>
              <p className="text-dark-500">
                {result.correct_count} correct · {result.incorrect_count} incorrect · {result.unanswered_count} unanswered
              </p>
              <p className="text-sm text-dark-400 mt-1">Score: {result.score}/{result.total}</p>

              <div className="flex justify-center gap-6 mt-6">
                {[
                  { label: 'Correct', value: result.correct_count, color: 'text-green-600', bg: 'bg-green-50' },
                  { label: 'Incorrect', value: result.incorrect_count, color: 'text-red-600', bg: 'bg-red-50' },
                  { label: 'Unanswered', value: result.unanswered_count, color: 'text-amber-600', bg: 'bg-amber-50' },
                ].map(({ label, value, color, bg }) => (
                  <div key={label} className={`${bg} px-4 py-2 rounded-xl text-center`}>
                    <div className={`text-xl font-bold ${color}`}>{value}</div>
                    <div className="text-xs text-dark-400">{label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Difficulty breakdown */}
            <div className="glass-card-solid p-6 mb-8">
              <h3 className="font-semibold text-dark-900 mb-4 flex items-center gap-2">
                <FiBarChart2 className="w-5 h-5 text-primary-600" /> Difficulty Breakdown
              </h3>
              <div className="grid grid-cols-3 gap-4">
                {Object.entries(result.difficulty_breakdown).map(([diff, data]) => (
                  <div key={diff} className="text-center p-3 rounded-xl bg-dark-50">
                    <div className={`text-sm font-semibold capitalize ${
                      diff === 'easy' ? 'text-green-600' : diff === 'hard' ? 'text-red-600' : 'text-amber-600'
                    }`}>{diff}</div>
                    <div className="text-lg font-bold text-dark-900 mt-1">{data.correct}/{data.total}</div>
                    <div className="text-xs text-dark-400">{data.percentage}%</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Subject breakdown */}
            <div className="glass-card-solid p-6 mb-8">
              <h3 className="font-semibold text-dark-900 mb-4">Subject Performance</h3>
              <div className="space-y-3">
                {Object.entries(result.subject_breakdown).map(([subject, data]) => (
                  <div key={subject}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-dark-700 font-medium">{subject}</span>
                      <span className="text-dark-500">{data.correct}/{data.total} ({data.percentage}%)</span>
                    </div>
                    <div className="w-full h-2 bg-dark-200 rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{
                        width: `${data.percentage}%`,
                        background: data.percentage >= 70 ? 'linear-gradient(90deg, #22c55e, #16a34a)' :
                                     data.percentage >= 40 ? 'linear-gradient(90deg, #f59e0b, #d97706)' :
                                     'linear-gradient(90deg, #ef4444, #dc2626)',
                      }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Questions Review */}
            <div className="glass-card-solid p-6 mb-8">
              <h3 className="font-semibold text-dark-900 mb-4">Question Review</h3>
              <div className="space-y-4">
                {result.questions.map((q, i) => (
                  <div key={q.question_id} className={`p-4 rounded-xl border-2 ${
                    q.is_correct ? 'border-green-200 bg-green-50/50' : 'border-red-200 bg-red-50/50'
                  }`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        q.is_correct ? 'bg-green-500' : 'bg-red-500'
                      }`}>
                        {q.is_correct ? <FiCheck className="w-4 h-4 text-white" /> : <FiX className="w-4 h-4 text-white" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-dark-900 mb-2">{i + 1}. {q.question_text}</p>
                        <div className="text-xs text-dark-500 space-y-1">
                          <p>Your answer: <span className={q.is_correct ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>{String.fromCharCode(65 + q.selected_option)}</span></p>
                          {!q.is_correct && <p>Correct answer: <span className="text-green-600 font-medium">{String.fromCharCode(65 + q.correct_option)}</span></p>}
                          <p className="text-dark-400">{q.subject} / {q.topic} · {q.difficulty}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-center gap-4">
              <motion.button
                onClick={() => setStage('config')}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="btn-secondary flex items-center gap-2"
              >
                <FiRefreshCw className="w-4 h-4" /> New Test
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
