'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';

export function AnimatedCounter({ value, suffix = '', duration = 1.5, decimals = 0, className = '' }: {
  value: number;
  suffix?: string;
  duration?: number;
  decimals?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    const steps = 60;
    const increment = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(current);
      }
    }, (duration * 1000) / steps);
    return () => clearInterval(timer);
  }, [isInView, value, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {count.toFixed(decimals)}{suffix}
    </span>
  );
}

export function AnimatedStat({ label, value, suffix = '', icon: Icon, color, index = 0 }: {
  label: string;
  value: number;
  suffix?: string;
  icon: React.ElementType;
  color: string;
  index?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -2 }}
      className="group relative bg-white rounded-xl border border-neutral-100/80 p-4 transition-shadow hover:shadow-soft"
    >
      <div className="flex items-center justify-between mb-2">
        <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <div className="text-xl font-semibold text-neutral-900">
        <AnimatedCounter value={value} suffix={suffix} />
      </div>
      <div className="text-xs text-neutral-400 mt-0.5">{label}</div>
    </motion.div>
  );
}
