'use client';

import { motion } from 'framer-motion';

const levels = [
  { range: '0', class: 'bg-neutral-100' },
  { range: '1-3', class: 'bg-neutral-200' },
  { range: '4-6', class: 'bg-neutral-400' },
  { range: '7-9', class: 'bg-neutral-600' },
  { range: '10+', class: 'bg-neutral-900' },
];

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function generateWeeks() {
  const weeks = [];
  for (let w = 0; w < 12; w++) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const val = Math.floor(Math.random() * 12);
      week.push(val);
    }
    weeks.push(week);
  }
  return weeks;
}

export function StudyHeatmap() {
  const data = generateWeeks();
  return (
    <div className="overflow-x-auto scroll-hide">
      <div className="flex gap-1" style={{ minWidth: 12 * 14 }}>
        <div className="flex flex-col gap-1 mr-2">
          {days.map((d) => (
            <div key={d} className="h-3 text-[8px] text-neutral-400 leading-3">{d}</div>
          ))}
        </div>
        {data.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {week.map((val, di) => {
              let cls = 'bg-neutral-100';
              if (val > 0 && val <= 3) cls = 'bg-neutral-200';
              else if (val > 3 && val <= 6) cls = 'bg-neutral-400';
              else if (val > 6 && val <= 9) cls = 'bg-neutral-600';
              else if (val > 9) cls = 'bg-neutral-900';
              return (
                <motion.div
                  key={di}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: (wi * 7 + di) * 0.003, duration: 0.2 }}
                  className={`w-3 h-3 rounded-[3px] ${cls} transition-colors duration-300 hover:ring-1 hover:ring-neutral-900/30 cursor-pointer`}
                  title={`${val} hours`}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-1 mt-2 justify-end">
        <span className="text-[9px] text-neutral-400">Less</span>
        {levels.map((l) => (
          <div key={l.range} className={`w-3 h-3 rounded-[2px] ${l.class}`} />
        ))}
        <span className="text-[9px] text-neutral-400">More</span>
      </div>
    </div>
  );
}
