'use client';

import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';

const RANKS = [
  { value: 50, label: 'Top 50', emoji: '🔥', description: 'Elite', color: '#4F46E5' },
  { value: 100, label: 'Top 100', emoji: '⭐', description: 'Outstanding', color: '#7C3AED' },
  { value: 500, label: 'Top 500', emoji: '💫', description: 'Excellent', color: '#059669' },
  { value: 1000, label: 'Top 1000', emoji: '🎯', description: 'Competitive', color: '#D97706' },
  { value: 5000, label: 'Top 5000', emoji: '📊', description: 'Balanced', color: '#6366F1' },
  { value: 10000, label: 'Top 10000', emoji: '📈', description: 'Steady', color: '#EC4899' },
];

function getRankData(value: number) {
  let closest = RANKS[0];
  for (const r of RANKS) {
    if (Math.abs(r.value - value) < Math.abs(closest.value - value)) {
      closest = r;
    }
  }
  return closest;
}

const CIRCUMFERENCE = 2 * Math.PI * 110;

export function TargetRing({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [isDragging, setIsDragging] = useState(false);
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; size: number; color: string }[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const particleId = useRef(0);

  const rankData = getRankData(value);
  const progress = value / 10000;
  const dashOffset = CIRCUMFERENCE * (1 - progress);

  const studyHours = Math.round(620 / (1 - progress + 0.01));
  const aiConfidence = Math.min(97, 65 + (1 - progress) * 30);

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
      const pct = angle / (2 * Math.PI);
      const rankVal = Math.max(1, Math.round(pct * 10000));
      onChange(rankVal);

      const id = particleId.current++;
      setParticles((prev) => [
        ...prev.slice(-15),
        {
          id,
          x: clientX - (containerRef.current?.getBoundingClientRect().left || 0),
          y: clientY - (containerRef.current?.getBoundingClientRect().top || 0),
          size: 2 + Math.random() * 3,
          color: rankData.color,
        },
      ]);
      setTimeout(() => setParticles((prev) => prev.filter((p) => p.id !== id)), 800);
    },
    [onChange, rankData.color]
  );

  const dragHandleAngle = useMemo(() => {
    return (value / 10000) * 2 * Math.PI - Math.PI / 2;
  }, [value]);

  return (
    <div className="flex flex-col items-center">
      <div
        ref={containerRef}
        className="relative w-[300px] h-[300px] sm:w-[340px] sm:h-[340px] cursor-pointer select-none"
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
        {/* Particles */}
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full pointer-events-none"
            style={{
              width: p.size,
              height: p.size,
              backgroundColor: p.color,
              left: p.x,
              top: p.y,
            }}
            initial={{ opacity: 0.8, scale: 1 }}
            animate={{ opacity: 0, scale: 0, y: -30 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        ))}

        {/* Ring */}
        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 260 260">
          <circle cx="130" cy="130" r="110" fill="none" stroke="#E5E7EB" strokeWidth="5" />
          <motion.circle
            cx="130"
            cy="130"
            r="110"
            fill="none"
            stroke={rankData.color}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            initial={false}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>

        {/* Rank markers */}
        {RANKS.map((r) => {
          const a = (r.value / 10000) * 2 * Math.PI - Math.PI / 2;
          const x = 130 + 110 * Math.cos(a);
          const y = 130 + 110 * Math.sin(a);
          return (
            <motion.div
              key={r.value}
              className="absolute w-1.5 h-1.5 rounded-full"
              style={{
                left: `calc(50% + ${(x - 130) / 260 * 100}%)`,
                top: `calc(50% + ${(y - 130) / 260 * 100}%)`,
                backgroundColor: value <= r.value ? rankData.color : '#D1D5DB',
                transform: 'translate(-50%, -50%)',
              }}
              animate={value <= r.value ? { scale: [1, 1.3, 1] } : {}}
              transition={{ duration: 0.5, repeat: value <= r.value ? Infinity : 0, repeatDelay: 2 }}
            />
          );
        })}

        {/* Drag handle */}
        <motion.div
          className="absolute w-5 h-5 rounded-full bg-white shadow-lg border-2 cursor-grab active:cursor-grabbing z-10"
          style={{ borderColor: rankData.color }}
          animate={{
            left: `calc(50% + ${110 * Math.cos(dragHandleAngle)}px)`,
            top: `calc(50% + ${110 * Math.sin(dragHandleAngle)}px)`,
          }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        />

        {/* Center display */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <motion.div
              key={value}
              initial={{ scale: 1.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="text-3xl mb-1"
            >
              {rankData.emoji}
            </motion.div>
            <motion.div
              key={`rank-${value}`}
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="text-[1.8rem] font-semibold text-neutral-900 tracking-tight"
            >
              {rankData.label}
            </motion.div>
            <motion.p
              key={`desc-${value}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.4 }}
              className="text-sm text-neutral-400 mt-0.5"
            >
              {rankData.description}
            </motion.p>
            <motion.p
              key={`pct-${value}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25, duration: 0.4 }}
              className="text-xs text-neutral-300 mt-2"
            >
              Top {((1 - value / 10000) * 100).toFixed(1)}%
            </motion.p>
          </div>
        </div>
      </div>

      {/* Live stats */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="flex gap-8 mt-6"
      >
        <div className="text-center">
          <motion.div key={studyHours} className="text-sm font-semibold text-neutral-900 tabular-nums">
            ~{studyHours}h
          </motion.div>
          <div className="text-[10px] text-neutral-400 mt-0.5">Expected Study</div>
        </div>
        <div className="w-px bg-neutral-200" />
        <div className="text-center">
          <motion.div key={aiConfidence} className="text-sm font-semibold text-neutral-900 tabular-nums">
            {Math.round(aiConfidence)}%
          </motion.div>
          <div className="text-[10px] text-neutral-400 mt-0.5">AI Confidence</div>
        </div>
        <div className="w-px bg-neutral-200" />
        <div className="text-center">
          <div className="text-sm font-semibold text-neutral-900 tabular-nums">
            {Math.round(36 / (1 - progress + 0.01))}w
          </div>
          <div className="text-[10px] text-neutral-400 mt-0.5">Roadmap</div>
        </div>
      </motion.div>
    </div>
  );
}
