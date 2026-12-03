import React from 'react';

/**
 * A small, quiet brand mark used wherever the product previously showed a mascot.
 * Keeping the component API makes the rest of the application independent of its look.
 */
export function Mascot({ size = 'md', message, className = '' }) {
  const dimension =
    size === 'sm' ? 'h-8 w-8 text-sm' : size === 'lg' ? 'h-14 w-14 text-xl' : size === 'xl' ? 'h-16 w-16 text-2xl' : 'h-10 w-10 text-base';

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <div
        className={`${dimension} flex shrink-0 items-center justify-center rounded-lg bg-zinc-900 font-semibold tracking-tight text-white dark:bg-zinc-100 dark:text-zinc-900`}
        aria-label="PathUp"
      >
        P
      </div>

      {message && (
        <div className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm leading-6 text-zinc-600 shadow-soft dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
          {message}
        </div>
      )}
    </div>
  );
}
