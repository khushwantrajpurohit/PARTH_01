'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  FiAward,
  FiCalendar,
  FiClock,
  FiBookOpen,
  FiCheckCircle,
  FiAlertTriangle,
  FiStar,
  FiArrowLeft,
  FiHome,
  FiDownload,
} from 'react-icons/fi';
import { CardSkeleton, ErrorToast } from '@/components/shared';
import { api } from '@/lib/api';
import type { ExamSummary } from '@/types';
import clsx from 'clsx';

export default function ExamSummaryPage() {
  const [summary, setSummary] = useState<ExamSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSummary();
  }, []);

  const loadSummary = async () => {
    try {
      const data = await api.get<ExamSummary>('/progress/exam-summary');
      setSummary(data);
    } catch (err) {
      setError('Failed to load exam summary');
    } finally {
      setLoading(false);
    }
  };

  const getReadinessColor = (score: number) => {
    if (score >= 80) return 'text-accent-500';
    if (score >= 60) return 'text-amber-500';
    return 'text-red-500';
  };

  const getReadinessBg = (score: number) => {
    if (score >= 80) return 'from-accent-500 to-emerald-500';
    if (score >= 60) return 'from-amber-500 to-orange-500';
    return 'from-red-500 to-rose-500';
  };

  const getReadinessLabel = (score: number) => {
    if (score >= 80) return 'Ready';
    if (score >= 60) return 'Almost There';
    return 'Needs Work';
  };

  if (loading) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <CardSkeleton />
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  if (!summary) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-50 via-white to-primary-50/30 p-4 lg:p-8">
      <ErrorToast message={error} onClose={() => setError(null)} />

      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
          <div className="flex items-center gap-4 mb-2">
            <Link href="/dashboard" className="btn-ghost p-2">
              <FiArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-2xl font-bold text-dark-900">Exam Summary</h1>
          </div>

          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-8 md:p-12 text-center relative overflow-hidden"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${getReadinessBg(summary.readiness_score)} opacity-5`} />
            <div className="relative z-10">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                className="w-28 h-28 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center mx-auto mb-6 shadow-2xl"
              >
                <FiAward className="w-14 h-14 text-white" />
              </motion.div>

              <h2 className="text-3xl font-bold text-dark-900 mb-2">{summary.exam}</h2>
              <p className="text-dark-500 mb-8">
                Exam Date: {new Date(summary.exam_date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>

              <div className="flex items-center justify-center gap-2 mb-2">
                <span className={`text-6xl font-bold ${getReadinessColor(summary.readiness_score)}`}>
                  {summary.readiness_score}%
                </span>
              </div>
              <p className="text-lg text-dark-500 mb-2">Readiness Score</p>
              <span className={clsx(
                'inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-sm font-semibold',
                summary.readiness_score >= 80 && 'bg-accent-50 text-accent-700 border border-accent-200',
                summary.readiness_score >= 60 && summary.readiness_score < 80 && 'bg-amber-50 text-amber-700 border border-amber-200',
                summary.readiness_score < 60 && 'bg-red-50 text-red-700 border border-red-200',
              )}>
                <FiStar className="w-4 h-4" />
                {getReadinessLabel(summary.readiness_score)}
              </span>
            </div>
          </motion.div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Days Remaining', value: `${summary.days_remaining}`, icon: FiCalendar, color: 'from-blue-500 to-blue-600' },
              { label: 'Study Hours', value: `${summary.total_study_hours}h`, icon: FiClock, color: 'from-purple-500 to-purple-600' },
              { label: 'Topics Covered', value: `${Math.round(summary.coverage_percentage)}%`, icon: FiBookOpen, color: 'from-accent-500 to-accent-600' },
              { label: 'Avg Quiz Score', value: `${Math.round(summary.average_quiz_score)}%`, icon: FiStar, color: 'from-amber-500 to-amber-600' },
            ].map((stat) => (
              <div key={stat.label} className="glass-card-solid p-5 text-center">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mx-auto mb-3 shadow-lg`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
                <p className="text-2xl font-bold text-dark-800">{stat.value}</p>
                <p className="text-sm text-dark-400 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-card-solid p-6">
              <h2 className="text-lg font-semibold text-dark-800 mb-4">Strong Areas</h2>
              {summary.strong_areas.length > 0 ? (
                <div className="space-y-3">
                  {summary.strong_areas.map((area, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-accent-50 border border-accent-100">
                      <FiCheckCircle className="w-5 h-5 text-accent-500 shrink-0" />
                      <span className="text-sm font-medium text-accent-800">{area}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-dark-400 text-sm">No strong areas identified yet.</p>
              )}
            </div>

            <div className="glass-card-solid p-6">
              <h2 className="text-lg font-semibold text-dark-800 mb-4">Areas to Focus</h2>
              {summary.weak_areas.length > 0 ? (
                <div className="space-y-3">
                  {summary.weak_areas.map((area, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-red-50 border border-red-100">
                      <FiAlertTriangle className="w-5 h-5 text-red-500 shrink-0" />
                      <span className="text-sm font-medium text-red-800">{area}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-dark-400 text-sm">No weak areas identified.</p>
              )}
            </div>
          </div>

          <div className="glass-card-solid p-6">
            <h2 className="text-lg font-semibold text-dark-800 mb-4">Recommendations</h2>
            {summary.recommendations.length > 0 ? (
              <div className="space-y-3">
                {summary.recommendations.map((rec, i) => (
                  <div key={i} className="flex items-start gap-3 p-4 rounded-xl bg-primary-50 border border-primary-100">
                    <span className="w-6 h-6 rounded-full bg-primary-600 text-white flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-sm text-primary-800">{rec}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-dark-400 text-sm">No recommendations available.</p>
            )}
          </div>

          <div className="flex justify-center gap-4">
            <Link href="/dashboard" className="btn-primary flex items-center gap-2">
              <FiHome className="w-4 h-4" />
              Back to Dashboard
            </Link>
            <button className="btn-secondary flex items-center gap-2">
              <FiDownload className="w-4 h-4" />
              Download Report
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
