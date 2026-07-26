'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { FiArrowLeft, FiBookOpen, FiZap } from 'react-icons/fi';
import { NavShell } from '@/components/shared/NavShell';
import { AppLayout } from '@/components/shared/AppLayout';
import { CardSkeleton, ErrorToast } from '@/components/shared';
import { api } from '@/lib/api';

interface Detail {
  subject: string; topic: string; weightage: number; mastery: number | null;
  explanation: string | null;
  related_questions: { id: string; question_text: string; difficulty: string }[];
}

export default function StudyTopicPage() {
  const { topicId } = useParams<{ topicId: string }>();
  const router = useRouter();
  const topic = decodeURIComponent(topicId);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    api.get<Detail>(`/study/${encodeURIComponent(topic)}`)
      .then(setDetail)
      .catch(() => setError('Failed to load this study topic.'));
  }, [topic]);

  const generateQuiz = async () => {
    if (!detail) return;
    setGenerating(true);
    try {
      const quiz = await api.post<{ id: string }>('/quiz/generate', {
        topic: detail.topic, subject: detail.subject, num_questions: 5, difficulty: 'medium',
      });
      router.push(`/quiz/${quiz.id}`);
    } catch {
      setError('Failed to generate a quiz.');
    } finally {
      setGenerating(false);
    }
  };

  if (!detail) return (
    <NavShell>
      <AppLayout><CardSkeleton /><ErrorToast message={error} onClose={() => setError(null)} /></AppLayout>
    </NavShell>
  );

  return (
    <NavShell>
      <AppLayout>
        <ErrorToast message={error} onClose={() => setError(null)} />
        <div className="space-y-6">
          <Link href="/study" className="inline-flex items-center gap-2 text-xs text-neutral-500 hover:text-neutral-700 transition-colors">
            <FiArrowLeft className="w-3.5 h-3.5" /> Back to study
          </Link>

          <div className="bg-white rounded-2xl border border-neutral-100/80 p-5">
            <div className="flex items-center gap-3">
              <FiBookOpen className="w-6 h-6 text-blue-600" />
              <div>
                <h1 className="text-base font-semibold text-neutral-900">{detail.topic}</h1>
                <p className="text-xs text-neutral-400">{detail.subject} &middot; {detail.weightage}% exam weightage</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-neutral-600">
              {detail.mastery === null ? 'Complete practice to establish your mastery.' : `Current mastery: ${Math.round(detail.mastery * 100)}%.`}
            </p>
            {detail.explanation && (
              <div className="mt-4 rounded-xl bg-blue-50 p-4 text-sm text-neutral-700">{detail.explanation}</div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-neutral-100/80 p-5">
            <h2 className="text-sm font-semibold text-neutral-900">Related GATE questions</h2>
            <div className="mt-4 space-y-3">
              {detail.related_questions.length ? detail.related_questions.map((q) => (
                <div key={q.id} className="rounded-xl border border-neutral-100 p-4">
                  <p className="text-sm text-neutral-700">{q.question_text}</p>
                  <span className="text-xs text-neutral-400 capitalize mt-1 block">{q.difficulty}</span>
                </div>
              )) : <p className="text-sm text-neutral-400">No related questions available.</p>}
            </div>
          </div>

          <button
            onClick={generateQuiz}
            disabled={generating}
            className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-800 transition-colors active:scale-[0.97]"
          >
            <FiZap className="w-4 h-4" />
            {generating ? 'Generating...' : 'Generate Quiz for This Topic'}
          </button>
        </div>
      </AppLayout>
    </NavShell>
  );
}
