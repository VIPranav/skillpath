import React from 'react';
import { motion } from 'framer-motion';
import { usePrefersReducedMotion } from './tokens';

const COLOR_MAP = {
  green: 'bg-emerald-600',
  emerald: 'bg-emerald-600',
  blue: 'bg-emerald-600',
  teal: 'bg-emerald-600',
  orange: 'bg-amber-500',
  purple: 'bg-zinc-700',
  gold: 'bg-amber-500',
  gray: 'bg-zinc-400',
  red: 'bg-rose-500',
};

export function ProgressBar({
  value,
  percent,
  max = 100,
  color = 'green',
  height = 'md',
  label,
  showLabel = false,
  showPercent = false,
  className = '',
}) {
  const reducedMotion = usePrefersReducedMotion();
  const raw = value ?? percent ?? 0;
  const pct = Math.max(0, Math.min(100, max > 0 ? Math.round((raw / max) * 100) : 0));

  const heightCls = height === 'sm' ? 'h-1' : height === 'lg' ? 'h-2.5' : 'h-1.5';

  return (
    <div className={`w-full ${className}`}>
      {(label || showPercent || showLabel) && (
        <div className="mb-2 flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
          <span>{label}</span>
          {(showPercent || showLabel) && <span>{pct}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || 'Progress'}
        className={`w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800 ${heightCls}`}
      >
        <motion.div
          initial={reducedMotion ? false : { width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={reducedMotion ? { duration: 0 } : { duration: 0.4, ease: 'easeOut' }}
          className={`h-full rounded-full ${COLOR_MAP[color] || COLOR_MAP.green}`}
        />
      </div>
    </div>
  );
}
