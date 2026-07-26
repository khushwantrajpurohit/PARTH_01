'use client';

import { motion } from 'framer-motion';
import { FiRefreshCw, FiClock, FiChevronRight, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';
import { NavShell } from '@/components/shared/NavShell';
import { AppLayout } from '@/components/shared/AppLayout';
import Link from 'next/link';

const revisionItems = [
  { title: 'Binary Search Trees', subject: 'Data Structures', due: 'Today', priority: 'high' },
  { title: 'Page Replacement Algorithms', subject: 'Operating Systems', due: 'Today', priority: 'high' },
  { title: 'ER Diagrams', subject: 'DBMS', due: 'Tomorrow', priority: 'medium' },
  { title: 'Sorting Algorithms Comparison', subject: 'Algorithms', due: 'Tomorrow', priority: 'medium' },
  { title: 'TCP Congestion Control', subject: 'Computer Networks', due: 'In 3 days', priority: 'low' },
  { title: 'Pumping Lemma', subject: 'TOC', due: 'In 3 days', priority: 'low' },
];

const priorityColors: Record<string, string> = {
  high: 'bg-rose-50 text-rose-600',
  medium: 'bg-amber-50 text-amber-600',
  low: 'bg-neutral-100 text-neutral-500',
};

export default function RevisionPage() {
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
              <h1 className="text-base font-semibold text-neutral-900">Revision</h1>
              <p className="text-xs text-neutral-400 mt-0.5">Spaced repetition schedule</p>
            </div>
          </motion.div>

          <div className="bg-white rounded-2xl border border-neutral-100/80 p-5">
            <h2 className="text-xs font-semibold text-neutral-900 mb-4">Due for Review</h2>
            <div className="space-y-2">
              {revisionItems.map((item, i) => (
                <motion.div
                  key={`${item.title}-${i}`}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04, duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link
                    href={`/study/${encodeURIComponent(item.title)}`}
                    className="flex items-center gap-4 p-4 rounded-xl border border-neutral-100 hover:border-neutral-300 hover:bg-neutral-50 transition-all group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                      <FiRefreshCw className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-neutral-900 group-hover:text-neutral-700 transition-colors truncate">{item.title}</p>
                      <p className="text-xs text-neutral-400 mt-0.5">{item.subject}</p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`tag ${priorityColors[item.priority]}`}>{item.due}</span>
                      <FiChevronRight className="w-4 h-4 text-neutral-300 group-hover:text-neutral-500 transition-colors" />
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {[
              { label: 'Revised Today', value: '3 topics', icon: FiCheckCircle, color: 'bg-emerald-50 text-emerald-600' },
              { label: 'Pending Review', value: '6 topics', icon: FiAlertCircle, color: 'bg-amber-50 text-amber-600' },
              { label: 'Next Review', value: 'In 2 days', icon: FiClock, color: 'bg-blue-50 text-blue-600' },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.04, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="bg-white rounded-2xl border border-neutral-100/80 p-5"
              >
                <div className={`w-10 h-10 rounded-xl ${s.color} flex items-center justify-center mb-3`}>
                  <s.icon className="w-5 h-5" />
                </div>
                <p className="text-xl font-semibold text-neutral-900">{s.value}</p>
                <p className="text-xs text-neutral-400 mt-1">{s.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </AppLayout>
    </NavShell>
  );
}
