'use client';

import { motion } from 'framer-motion';

export function AnimatedCheckbox({ checked, onChange, id }: {
  checked: boolean;
  onChange: (v: boolean) => void;
  id?: string;
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className="relative w-5 h-5 flex-shrink-0"
    >
      <motion.div
        animate={checked ? { backgroundColor: '#111827', borderColor: '#111827' } : { backgroundColor: 'transparent', borderColor: '#D4D4D4' }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="absolute inset-0 rounded-md border-2"
      />
      {checked && (
        <motion.svg
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 w-full h-full p-1"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <motion.path
            d="M5 13l4 4L19 7"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.3, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          />
        </motion.svg>
      )}
      {/* Ripple */}
      {checked && (
        <motion.div
          initial={{ scale: 0.8, opacity: 0.5 }}
          animate={{ scale: 2, opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="absolute inset-0 rounded-md bg-neutral-900/20"
        />
      )}
    </button>
  );
}
