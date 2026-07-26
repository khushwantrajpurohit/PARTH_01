'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiTarget, FiSearch, FiCalendar, FiBookOpen, FiChevronRight } from 'react-icons/fi';
import { NavShell } from '@/components/shared/NavShell';
import { AppLayout } from '@/components/shared/AppLayout';
import Link from 'next/link';

const subjects = ['All', 'Data Structures', 'Algorithms', 'OS', 'DBMS', 'Networks', 'TOC', 'Compiler Design', 'Digital Logic'];

const pyqs = [
  { title: 'GATE CSE 2024', year: '2024', questions: 65, subject: 'All' },
  { title: 'Data Structures PYQs', year: '2020-2024', questions: 120, subject: 'Data Structures' },
  { title: 'Algorithms PYQs', year: '2020-2024', questions: 95, subject: 'Algorithms' },
  { title: 'Operating Systems PYQs', year: '2020-2024', questions: 85, subject: 'OS' },
  { title: 'DBMS PYQs', year: '2020-2024', questions: 72, subject: 'DBMS' },
  { title: 'Computer Networks PYQs', year: '2020-2024', questions: 68, subject: 'Networks' },
];

export default function PYQPage() {
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = pyqs.filter((p) => {
    if (selectedSubject !== 'All' && p.subject !== selectedSubject) return false;
    if (search && !p.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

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
              <h1 className="text-base font-semibold text-neutral-900">PYQ Practice</h1>
              <p className="text-xs text-neutral-400 mt-0.5">Real GATE previous year questions</p>
            </div>
          </motion.div>

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1 max-w-md">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search PYQs..."
                className="input pl-10"
              />
            </div>
            <div className="flex items-center gap-2 overflow-x-auto scroll-hide">
              {subjects.map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedSubject(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-400 ease-apple ${
                    selectedSubject === s
                      ? 'bg-neutral-900 text-white'
                      : 'bg-neutral-100 text-neutral-500 hover:bg-neutral-200'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((pyq, i) => (
              <motion.div
                key={pyq.title}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <Link
                  href={`/pyq/${encodeURIComponent(pyq.title)}`}
                  className="card-hover p-5 block group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                      <FiTarget className="w-5 h-5" />
                    </div>
                    <FiChevronRight className="w-4 h-4 text-neutral-300 group-hover:text-neutral-500 transition-colors" />
                  </div>
                  <h3 className="font-semibold text-neutral-900 mb-2">{pyq.title}</h3>
                  <div className="flex items-center gap-3 text-xs text-neutral-400">
                    <span className="flex items-center gap-1"><FiCalendar className="w-3 h-3" />{pyq.year}</span>
                    <span className="flex items-center gap-1"><FiBookOpen className="w-3 h-3" />{pyq.questions} questions</span>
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
