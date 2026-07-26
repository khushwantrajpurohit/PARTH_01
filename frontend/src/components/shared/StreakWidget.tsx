'use client';

import { motion } from 'framer-motion';
import { FiTrendingUp, FiCalendar, FiStar, FiZap } from 'react-icons/fi';

interface StreakWidgetProps {
  currentStreak: number;
  longestStreak?: number;
  size?: 'sm' | 'md' | 'lg';
}

export function StreakWidget({ currentStreak, longestStreak, size = 'md' }: StreakWidgetProps) {
  const sizeClasses = {
    sm: 'p-4 gap-2',
    md: 'p-6 gap-3',
    lg: 'p-8 gap-4',
  };

  const iconSize = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  };

  const textSize = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-4xl',
  };

  const flameVariants = {
    idle: { scale: 1 },
    burn: {
      scale: [1, 1.15, 1],
      transition: { duration: 1.5, repeat: Infinity },
    },
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500 via-orange-400 to-amber-500 text-white ${sizeClasses[size]}`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent_60%)]" />
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <motion.div
            variants={flameVariants}
            initial="idle"
            animate={currentStreak > 0 ? 'burn' : 'idle'}
            className="relative"
          >
            <FiZap className={`${iconSize[size]} text-yellow-200`} />
            {currentStreak > 0 && (
              <motion.div
                className="absolute inset-0"
                animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0, 0.4] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <FiZap className={`${iconSize[size]} text-yellow-200`} />
              </motion.div>
            )}
          </motion.div>
          <div>
            <motion.span
              key={currentStreak}
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className={`${textSize[size]} font-bold`}
            >
              {currentStreak}
            </motion.span>
            <span className="text-sm ml-1 opacity-80">day streak</span>
          </div>
        </div>
        {longestStreak && (
          <div className="text-right">
            <p className="text-xs opacity-80">Best</p>
            <p className="text-sm font-semibold flex items-center gap-1">
              <FiStar className="w-3 h-3" />
              {longestStreak}
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
