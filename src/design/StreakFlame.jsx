import React from 'react';
import { Flame } from 'lucide-react';
import { motion } from 'framer-motion';
import { usePrefersReducedMotion } from './tokens';

export function StreakFlame({ streak = 0, showLabel = false, className = '' }) {
  const reducedMotion = usePrefersReducedMotion();
  const active = streak > 0;

  return (
    <div
      className={[
        'inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-sm font-extrabold',
        active
          ? 'border-amber-300 bg-amber-50 text-amber-600 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-400'
          : 'border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400',
        className,
      ].join(' ')}
      aria-label={`${streak} day streak`}
    >
      <motion.span
        animate={active && !reducedMotion ? { scale: [1, 1.15, 1], rotate: [0, -4, 4, 0] } : undefined}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        className="inline-flex"
      >
        <Flame className={`h-4 w-4 ${active ? 'fill-brand-amber text-brand-amber' : ''}`} />
      </motion.span>
      <span>{streak}</span>
      {showLabel && <span className="text-xs uppercase">{streak === 1 ? 'day' : 'days'}</span>}
    </div>
  );
}
