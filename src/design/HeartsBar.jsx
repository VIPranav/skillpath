import React from 'react';
import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { usePrefersReducedMotion } from './tokens';

export function HeartsBar({ hearts = 5, max = 5, compact = false, className = '' }) {
  const reducedMotion = usePrefersReducedMotion();

  if (compact) {
    return (
      <div
        className={`inline-flex items-center gap-1.5 rounded-full border-2 border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/50 px-3 py-1.5 text-sm font-extrabold text-brand-red ${className}`}
        aria-label={`${hearts} of ${max} hearts remaining`}
      >
        <Heart className="h-4 w-4 fill-brand-red text-brand-red" />
        <span>{hearts}</span>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-1 ${className}`}
      aria-label={`${hearts} of ${max} hearts remaining`}
    >
      {Array.from({ length: max }, (_, idx) => {
        const filled = idx < hearts;
        return (
          <motion.div
            key={idx}
            animate={reducedMotion ? undefined : filled ? { scale: 1 } : { scale: 0.88 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <Heart
              className={`h-5 w-5 transition-colors ${
                filled
                  ? 'fill-brand-red text-brand-red'
                  : 'fill-slate-200 text-slate-300 dark:fill-slate-700 dark:text-slate-600'
              }`}
            />
          </motion.div>
        );
      })}
    </div>
  );
}
