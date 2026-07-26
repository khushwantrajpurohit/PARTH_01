'use client';

import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';

const MIN_HOURS = 1;
const MAX_HOURS = 12;
const OUTER_RADIUS = 100;
const INNER_RADIUS = 80;

function getHourFromAngle(angle: number): number {
  const normalized = ((angle % 360) + 360) % 360;
  const pct = normalized / 360;
  return Math.max(MIN_HOURS, Math.min(MAX_HOURS, Math.round(pct * (MAX_HOURS - MIN_HOURS) + MIN_HOURS)));
}

export function HourRing({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const progress = (value - MIN_HOURS) / (MAX_HOURS - MIN_HOURS);
  const circumference = 2 * Math.PI * OUTER_RADIUS;
  const dashOffset = circumference * (1 - progress);
  const segments = Array.from({ length: MAX_HOURS - MIN_HOURS + 1 }, (_, i) => i + MIN_HOURS);

  const handleDrag = useCallback(
    (clientX: number, clientY: number) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      let angle = Math.atan2(dy, dx) + Math.PI / 2;
      if (angle < 0) angle += 2 * Math.PI;
      onChange(getHourFromAngle((angle / (2 * Math.PI)) * 360));
    },
    [onChange]
  );

  return (
    <div className="flex flex-col items-center">
      <div
        ref={containerRef}
        className="relative w-[280px] h-[280px] select-none"
        onPointerDown={(e) => {
          setIsDragging(true);
          handleDrag(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (isDragging) handleDrag(e.clientX, e.clientY);
        }}
        onPointerUp={() => setIsDragging(false)}
        onPointerLeave={() => setIsDragging(false)}
      >
        <svg className="w-full h-full" viewBox="0 0 260 260">
          {/* Inner ring */}
          <circle cx="130" cy="130" r={INNER_RADIUS} fill="none" stroke="#F3F4F6" strokeWidth="3" />

          {/* Outer ring track */}
          <circle cx="130" cy="130" r={OUTER_RADIUS} fill="none" stroke="#E5E7EB" strokeWidth="7" />

          {/* Outer ring progress */}
          <motion.circle
            cx="130"
            cy="130"
            r={OUTER_RADIUS}
            fill="none"
            stroke="#111827"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            initial={false}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            transform="rotate(-90 130 130)"
          />

          {/* Tick marks */}
          {segments.map((h) => {
            const angle = ((h - MIN_HOURS) / (MAX_HOURS - MIN_HOURS)) * 360 - 90;
            const rad = (angle * Math.PI) / 180;
            const x1 = 130 + (OUTER_RADIUS - 6) * Math.cos(rad);
            const y1 = 130 + (OUTER_RADIUS - 6) * Math.sin(rad);
            const x2 = 130 + (OUTER_RADIUS + 3) * Math.cos(rad);
            const y2 = 130 + (OUTER_RADIUS + 3) * Math.sin(rad);
            return (
              <line key={h} x1={x1} y1={y1} x2={x2} y2={y2} stroke={h <= value ? '#111827' : '#D1D5DB'} strokeWidth="2" strokeLinecap="round" />
            );
          })}

          {/* Hour labels */}
          {[2, 4, 6, 8, 10, 12].map((h) => {
            const a = ((h - MIN_HOURS) / (MAX_HOURS - MIN_HOURS)) * 360 - 90;
            const r = (a * Math.PI) / 180;
            const lr = OUTER_RADIUS + 22;
            return (
              <text key={`l-${h}`} x={130 + lr * Math.cos(r)} y={130 + lr * Math.sin(r)} textAnchor="middle" dominantBaseline="central" fill={h <= value ? '#111827' : '#9CA3AF'} fontSize="10" fontWeight="500">
                {h}h
              </text>
            );
          })}
        </svg>

        {/* Center display */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <motion.div
              key={value}
              initial={{ scale: 1.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="text-[2.8rem] font-semibold text-neutral-900 tracking-tight leading-none"
            >
              {value}
            </motion.div>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="text-sm text-neutral-400 mt-1"
            >
              hours / day
            </motion.p>
            <motion.p
              key={`w-${value}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              className="text-xs text-neutral-300 mt-2"
            >
              {value * 7}h / week
            </motion.p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="flex gap-8 mt-6"
      >
        <div className="text-center">
          <motion.div key={`rm-${value}`} className="text-sm font-semibold text-neutral-900 tabular-nums">
            {Math.round(36 / value)}w
          </motion.div>
          <div className="text-[10px] text-neutral-400 mt-0.5">Roadmap</div>
        </div>
        <div className="w-px bg-neutral-200" />
        <div className="text-center">
          <motion.div key={`cmp-${value}`} className="text-sm font-semibold text-neutral-900 tabular-nums">
            {Math.min(100, Math.round((value / 6) * 100))}%
          </motion.div>
          <div className="text-[10px] text-neutral-400 mt-0.5">Completion</div>
        </div>
        <div className="w-px bg-neutral-200" />
        <div className="text-center">
          <div className="text-sm font-semibold text-neutral-900 tabular-nums">
            {Math.min(95, 50 + value * 5)}%
          </div>
          <div className="text-[10px] text-neutral-400 mt-0.5">Success Prob.</div>
        </div>
      </motion.div>
    </div>
  );
}
