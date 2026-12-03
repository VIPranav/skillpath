import React from 'react';
import { motion } from 'framer-motion';
import { usePrefersReducedMotion } from './tokens';

const COLOR_MAP = {
  green: 'bg-brand-navy',
  blue: 'bg-brand-teal',
  orange: 'bg-brand-amber',
  purple: 'bg-brand-navy-light',
  gold: 'bg-brand-amber',
  red: 'bg-brand-red',
};

export function ProgressBar({
  value = 0,
  max = 100,
  color = 'green',
  height = 'md',
  label,
  showPercent = false,
  className = '',
}) {
  const reducedMotion = usePrefersReducedMotion();
  const pct = Math.max(0, Math.min(100, max > 0 ? Math.round((value / max) * 100) : 0));

  const heightCls = height === 'sm' ? 'h-2.5' : height === 'lg' ? 'h-5' : 'h-4';

  return (
    <div className={`w-full ${className}`}>
      {(label || showPercent) && (
        <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold uppercase tracking-wide text-slate-600 dark:text-slate-300">
          <span>{label}</span>
          {showPercent && <span>{pct}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'Progress'}
        className={`w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700/80 ${heightCls}`}
      >
        <motion.div
          initial={reducedMotion ? false : { width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 140, damping: 20 }}
          className={`relative h-full rounded-full ${COLOR_MAP[color] || COLOR_MAP.green}`}
        >
          <div className="absolute inset-x-2 top-1 h-1 rounded-full bg-white/35" />
        </motion.div>
      </div>
    </div>
  );
}
