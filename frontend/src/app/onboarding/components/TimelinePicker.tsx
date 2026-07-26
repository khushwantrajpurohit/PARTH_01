'use client';

import { useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const MONTHS_SHOWN = 24;

function formatDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

function getMonths(from: Date, count: number): Date[] {
  const dates: Date[] = [];
  for (let i = 0; i < count; i++) {
    const m = new Date(from);
    m.setMonth(m.getMonth() + i);
    m.setDate(1);
    dates.push(m);
  }
  return dates;
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function TimelinePicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const today = useMemo(() => new Date(), []);
  const months = useMemo(() => getMonths(today, MONTHS_SHOWN), [today]);

  const selectedDate = value ? new Date(value) : null;
  const daysRemaining = selectedDate
    ? Math.ceil((selectedDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    : null;
  const isFuture = daysRemaining !== null && daysRemaining > 0;

  const recs = useMemo(() => {
    if (!daysRemaining || daysRemaining <= 0) return null;
    const hpd = Math.max(1, Math.round(620 / daysRemaining));
    const revCycles = Math.max(1, Math.round(daysRemaining / 30));
    const completion = Math.min(99, Math.round((1 - 1 / (daysRemaining / 30 + 1)) * 100));
    return { hoursPerDay: hpd, weeks: Math.ceil(daysRemaining / 7), revCycles, completion };
  }, [daysRemaining]);

  const milestones = useMemo(() => {
    if (!daysRemaining || daysRemaining <= 0) return [];
    const ms: { label: string; day: number }[] = [];
    if (daysRemaining > 60) ms.push({ label: 'Halfway', day: daysRemaining / 2 });
    if (daysRemaining > 30) ms.push({ label: 'Revision', day: daysRemaining - 30 });
    ms.push({ label: 'Exam Day', day: 0 });
    return ms;
  }, [daysRemaining]);

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Live statistics */}
      <AnimatePresence mode="wait">
        {isFuture && recs ? (
          <motion.div
            key={value || 'empty'}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="text-center mb-6"
          >
            <div className="flex items-baseline justify-center gap-2">
              <motion.span
                key={`days-${daysRemaining}`}
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="text-[3.5rem] font-semibold text-neutral-900 tracking-tight leading-none tabular-nums"
              >
                {daysRemaining}
              </motion.span>
              <span className="text-lg text-neutral-400 font-medium">days left</span>
            </div>
            <div className="flex items-center justify-center gap-6 mt-4">
              <div className="text-center">
                <motion.div key={`hpd-${recs.hoursPerDay}`} className="text-sm font-semibold text-neutral-900 tabular-nums">
                  {recs.hoursPerDay}h
                </motion.div>
                <div className="text-[10px] text-neutral-400 mt-0.5">Recommended / day</div>
              </div>
              <div className="w-px h-6 bg-neutral-200" />
              <div className="text-center">
                <div className="text-sm font-semibold text-neutral-900 tabular-nums">
                  {recs.revCycles}x
                </div>
                <div className="text-[10px] text-neutral-400 mt-0.5">Revision Cycles</div>
              </div>
              <div className="w-px h-6 bg-neutral-200" />
              <div className="text-center">
                <motion.div key={`comp-${recs.completion}`} className="text-sm font-semibold text-neutral-900 tabular-nums">
                  {recs.completion}%
                </motion.div>
                <div className="text-[10px] text-neutral-400 mt-0.5">Predicted Completion</div>
              </div>
            </div>
          </motion.div>
        ) : daysRemaining !== null && daysRemaining <= 0 ? (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center text-sm text-rose-500 font-medium mb-6"
          >
            This date has passed. Please choose a future date.
          </motion.p>
        ) : null}
      </AnimatePresence>

      {/* Timeline */}
      <div
        ref={scrollRef}
        className="overflow-x-auto scroll-hide pb-4"
      >
        <div className="flex gap-6 px-4" style={{ minWidth: months.length * 140 }}>
          {months.map((month, mi) => {
            const monthKey = `${month.getFullYear()}-${month.getMonth()}`;
            const daysInMonth = getDaysInMonth(month.getFullYear(), month.getMonth());
            const isCurrentMonth =
              month.getMonth() === today.getMonth() && month.getFullYear() === today.getFullYear();
            const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

            const monthMs = months.slice(0, mi + 1).reduce((sum, m) => sum + getDaysInMonth(m.getFullYear(), m.getMonth()), 0);
            const milestoneInMonth = milestones.find((ms) => {
              const msDate = new Date(today);
              msDate.setDate(msDate.getDate() + ms.day);
              return msDate.getMonth() === month.getMonth() && msDate.getFullYear() === month.getFullYear();
            });

            return (
              <div key={monthKey} className="flex-shrink-0 w-[126px]">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-medium text-neutral-400 uppercase tracking-wider">
                    {month.toLocaleDateString('en-US', { month: 'short' })}
                  </span>
                  {milestoneInMonth && (
                    <span className="text-[9px] font-medium text-neutral-900 bg-neutral-100 px-1.5 py-0.5 rounded-full">
                      {milestoneInMonth.label}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-7 gap-[3px]">
                  {days.map((day) => {
                    const d = new Date(month.getFullYear(), month.getMonth(), day);
                    const dateStr = formatDate(d);
                    const isToday = dateStr === formatDate(today);
                    const isSelected = dateStr === value;
                    const isPast = d < today;

                    return (
                      <button
                        key={day}
                        onClick={() => !isPast && onChange(dateStr)}
                        disabled={isPast}
                        className={`w-[16px] h-[16px] rounded-full text-[9px] font-medium flex items-center justify-center transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isSelected
                            ? 'bg-neutral-900 text-white scale-110'
                            : isToday
                            ? 'bg-neutral-200 text-neutral-900'
                            : isPast
                            ? 'text-neutral-200 cursor-not-allowed'
                            : 'text-neutral-500 hover:bg-neutral-100'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Timeline progress bar */}
      {isFuture && recs && (
        <div className="mt-4 max-w-md mx-auto">
          <div className="w-full h-[2px] bg-neutral-100 rounded-full overflow-hidden">
            <motion.div
              key={value}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, (recs.completion))}%` }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="h-full rounded-full bg-neutral-900"
            />
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="text-[9px] text-neutral-300">Today</span>
            <span className="text-[9px] text-neutral-300">Exam</span>
          </div>
        </div>
      )}
    </div>
  );
}
