import React from 'react';
import { Flame } from 'lucide-react';

export function StreakFlame({ streak = 0, showLabel = false, className = '' }) {
  const active = streak > 0;

  return (
    <div
      className={[
        'inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs',
        active
          ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300'
          : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400',
        className,
      ].join(' ')}
      aria-label={`${streak} day streak`}
    >
      <Flame className={`h-3.5 w-3.5 ${active ? 'fill-current' : ''}`} />
      <span className="font-semibold tabular-nums">{streak}</span>
      {showLabel && <span className="font-medium opacity-70">{streak === 1 ? 'day' : 'days'}</span>}
    </div>
  );
}
