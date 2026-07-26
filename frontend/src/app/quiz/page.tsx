'use client';

import { motion } from 'framer-motion';
import { FiZap, FiClock, FiBarChart2, FiChevronRight, FiPlay } from 'react-icons/fi';
import { NavShell } from '@/components/shared/NavShell';
import { AppLayout } from '@/components/shared/AppLayout';
import Link from 'next/link';

const quizzes = [
  { title: 'Data Structures: Trees & Graphs', questions: 15, duration: '20 min', difficulty: 'Medium', subject: 'Data Structures' },
  { title: 'Algorithms: Sorting & Searching', questions: 12, duration: '15 min', difficulty: 'Easy', subject: 'Algorithms' },
  { title: 'OS: Memory Management', questions: 18, duration: '25 min', difficulty: 'Hard', subject: 'Operating Systems' },
  { title: 'DBMS: Normalization', questions: 10, duration: '12 min', difficulty: 'Medium', subject: 'DBMS' },
  { title: 'Networks: TCP/IP Stack', questions: 14, duration: '18 min', difficulty: 'Medium', subject: 'Computer Networks' },
  { title: 'TOC: Automata Theory', questions: 8, duration: '10 min', difficulty: 'Hard', subject: 'Theory of Computation' },
];

const difficultyColors: Record<string, string> = {
  Easy: 'bg-accent-50 text-accent-600',
  Medium: 'bg-amber-50 text-amber-600',
  Hard: 'bg-rose-50 text-rose-600',
};

export default function QuizPage() {
  return (
    <NavShell>
      <AppLayout>
        <div className="space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center justify-between"
          >
            <div>
              <h1 className="text-base font-semibold text-neutral-900">Quizzes</h1>
              <p className="text-xs text-neutral-400 mt-0.5">Test your knowledge with adaptive quizzes</p>
            </div>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quizzes.map((quiz, i) => (
              <motion.div
                key={quiz.title}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <Link
                  href={`/quiz/${encodeURIComponent(quiz.title)}`}
                  className="card-hover p-5 block group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                      <FiZap className="w-5 h-5" />
                    </div>
                    <FiChevronRight className="w-4 h-4 text-neutral-300 group-hover:text-neutral-500 transition-colors" />
                  </div>
                  <h3 className="font-semibold text-neutral-900 mb-2">{quiz.title}</h3>
                  <div className="flex items-center gap-3 text-xs text-neutral-400 mb-3">
                    <span className="flex items-center gap-1"><FiBarChart2 className="w-3 h-3" />{quiz.questions} questions</span>
                    <span className="flex items-center gap-1"><FiClock className="w-3 h-3" />{quiz.duration}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`tag ${difficultyColors[quiz.difficulty] || 'tag-neutral'}`}>{quiz.difficulty}</span>
                    <span className="text-xs text-neutral-400">{quiz.subject}</span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white rounded-2xl border border-neutral-100/80 p-5 flex items-center justify-between"
          >
            <div>
              <h3 className="text-sm font-semibold text-neutral-900 mb-0.5">Quick Practice</h3>
              <p className="text-xs text-neutral-400">10 random questions across all subjects.</p>
            </div>
            <Link href="/quiz/random" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-900 text-white text-xs font-medium hover:bg-neutral-800 transition-all active:scale-[0.97]">
              <FiPlay className="w-3.5 h-3.5" />
              Start
            </Link>
          </motion.div>
        </div>
      </AppLayout>
    </NavShell>
  );
}
