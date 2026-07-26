'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiSearch, FiBookOpen, FiChevronRight, FiClock, FiStar } from 'react-icons/fi';
import { NavShell } from '@/components/shared/NavShell';
import { AppLayout } from '@/components/shared/AppLayout';
import Link from 'next/link';

const subjects = [
  { name: 'Data Structures', topics: 12, done: 8, color: 'bg-blue-50 text-blue-600' },
  { name: 'Algorithms', topics: 15, done: 6, color: 'bg-purple-50 text-purple-600' },
  { name: 'Operating Systems', topics: 10, done: 10, color: 'bg-emerald-50 text-emerald-600' },
  { name: 'Computer Networks', topics: 8, done: 3, color: 'bg-amber-50 text-amber-600' },
  { name: 'DBMS', topics: 9, done: 7, color: 'bg-rose-50 text-rose-600' },
  { name: 'Theory of Computation', topics: 7, done: 2, color: 'bg-cyan-50 text-cyan-600' },
  { name: 'Compiler Design', topics: 6, done: 1, color: 'bg-orange-50 text-orange-600' },
  { name: 'Digital Logic', topics: 5, done: 4, color: 'bg-teal-50 text-teal-600' },
];

export default function StudyPage() {
  const [search, setSearch] = useState('');

  const filtered = subjects.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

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
              <h1 className="text-base font-semibold text-neutral-900">Study</h1>
              <p className="text-xs text-neutral-400 mt-0.5">Browse subjects and topics</p>
            </div>
          </motion.div>

          <div className="relative max-w-md">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search subjects..."
              className="input pl-10"
            />
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((subject, i) => (
              <motion.div
                key={subject.name}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <Link
                  href={`/study/${encodeURIComponent(subject.name)}`}
                  className="card-hover p-5 block group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-10 h-10 rounded-xl ${subject.color} flex items-center justify-center`}>
                      <FiBookOpen className="w-5 h-5" />
                    </div>
                    <FiChevronRight className="w-4 h-4 text-neutral-300 group-hover:text-neutral-500 transition-colors" />
                  </div>
                  <h3 className="font-semibold text-neutral-900 mb-1">{subject.name}</h3>
                  <div className="flex items-center gap-3 text-xs text-neutral-400 mb-3">
                    <span className="flex items-center gap-1"><FiBookOpen className="w-3 h-3" />{subject.topics} topics</span>
                    <span className="flex items-center gap-1"><FiStar className="w-3 h-3" />{subject.done} done</span>
                  </div>
                  <div className="w-full h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(subject.done / subject.topics) * 100}%` }}
                      transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full bg-neutral-900"
                    />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </AppLayout>
    </NavShell>
  );
}
