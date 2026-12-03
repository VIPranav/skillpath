import React from 'react';
import { Heart } from 'lucide-react';

export function HeartsBar({ hearts = 5, max = 5, maxHearts, compact = false, className = '' }) {
  const limit = maxHearts ?? max;

  if (compact) {
    return (
      <div
        className={`inline-flex h-8 items-center gap-1.5 rounded-md bg-rose-50 px-2.5 text-xs text-rose-600 dark:bg-rose-950/30 dark:text-rose-400 ${className}`}
        aria-label={`${hearts} of ${limit} hearts remaining`}
      >
        <Heart className="h-3.5 w-3.5 fill-current" />
        <span className="font-semibold tabular-nums">{hearts}</span>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-1 ${className}`}
      aria-label={`${hearts} of ${limit} hearts remaining`}
    >
      {Array.from({ length: limit }, (_, idx) => (
        <Heart
          key={idx}
          className={`h-4 w-4 ${
            idx < hearts
              ? 'fill-rose-500 text-rose-500'
              : 'fill-zinc-200 text-zinc-200 dark:fill-zinc-700 dark:text-zinc-700'
          }`}
        />
      ))}
    </div>
  );
}
