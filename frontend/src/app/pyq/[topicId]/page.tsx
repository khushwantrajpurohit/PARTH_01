'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { FiArrowLeft, FiCheckCircle, FiXCircle } from 'react-icons/fi';
import { NavShell } from '@/components/shared/NavShell';
import { AppLayout } from '@/components/shared/AppLayout';
import { CardSkeleton, ErrorToast } from '@/components/shared';
import { api } from '@/lib/api';
import type { PYQQuestion } from '@/types';

export default function PYQTopicPage() {
  const { topicId } = useParams<{ topicId: string }>();
  const topic = decodeURIComponent(topicId);
  const [questions, setQuestions] = useState<PYQQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [saved, setSaved] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { api.get<{ questions: PYQQuestion[] }>(`/pyq/${encodeURIComponent(topic)}`).then((r) => setQuestions(r.questions)).catch(() => setError('Failed to load PYQs.')); }, [topic]);

  if (!questions.length && !error) return (
    <NavShell>
      <AppLayout><CardSkeleton /></AppLayout>
    </NavShell>
  );

  const question = questions[index];
  const mark = async (correct: boolean) => {
    try { await api.post(`/pyq/${question.id}/attempt`, { self_marked_correct: correct }); setSaved(correct); }
    catch { setError('Could not save this attempt.'); }
  };

  return (
    <NavShell>
      <AppLayout>
        <ErrorToast message={error} onClose={() => setError(null)} />
        <div className="space-y-6">
          <Link href="/pyq" className="inline-flex items-center gap-2 text-xs text-neutral-500 hover:text-neutral-700 transition-colors">
            <FiArrowLeft className="w-3.5 h-3.5" /> PYQ topics
          </Link>

          {question ? (
            <div className="bg-white rounded-2xl border border-neutral-100/80 p-5">
              <p className="text-xs text-neutral-500">{question.subject} &middot; {question.difficulty}</p>
              <h1 className="mt-3 text-base font-semibold text-neutral-900">{question.question_text}</h1>
              <p className="mt-4 text-sm text-neutral-500">
                This dataset has no answer key. Solve it, then self-assess to update mastery.
              </p>
              <div className="mt-5 flex gap-3">
                <button onClick={() => mark(true)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-900 text-white text-xs font-medium hover:bg-neutral-800 transition-colors active:scale-[0.97]">
                  <FiCheckCircle className="w-3.5 h-3.5" /> I got it right
                </button>
                <button onClick={() => mark(false)} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-100 text-neutral-700 text-xs font-medium hover:bg-neutral-200 transition-colors active:scale-[0.97]">
                  <FiXCircle className="w-3.5 h-3.5" /> I need revision
                </button>
              </div>
              {saved !== null && (
                <p className="mt-4 text-sm text-neutral-600">
                  Attempt saved. {saved ? 'Great work!' : 'This topic will be prioritised for revision.'}
                </p>
              )}
              <div className="mt-6 flex justify-between">
                <button className="px-4 py-2 rounded-xl bg-neutral-100 text-neutral-700 text-xs font-medium hover:bg-neutral-200 transition-colors disabled:opacity-30" disabled={index === 0} onClick={() => { setIndex(index - 1); setSaved(null); }}>Previous</button>
                <button className="px-4 py-2 rounded-xl bg-neutral-900 text-white text-xs font-medium hover:bg-neutral-800 transition-colors disabled:opacity-30" disabled={index === questions.length - 1} onClick={() => { setIndex(index + 1); setSaved(null); }}>Next</button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-neutral-400">No PYQs available for this topic.</p>
          )}
        </div>
      </AppLayout>
    </NavShell>
  );
}
