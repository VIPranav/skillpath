import React from 'react';

const BADGE_VARIANTS = {
  green: 'bg-blue-100 text-blue-900 border-blue-300 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
  blue: 'bg-cyan-100 text-cyan-900 border-cyan-300 dark:bg-cyan-950/60 dark:text-cyan-300 dark:border-cyan-800',
  orange: 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  purple: 'bg-indigo-100 text-indigo-900 border-indigo-300 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800',
  gold: 'bg-amber-100 text-amber-900 border-amber-400 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700',
  red: 'bg-rose-100 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
  neutral: 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
};

export function Badge({ children, variant = 'neutral', icon, className = '' }) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wide',
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral,
        className,
      ].join(' ')}
    >
      {icon && <span aria-hidden="true">{icon}</span>}
      {children}
    </span>
  );
}

export function AchievementBadge({ name, description, icon = '🏆', earned = false, earnedAt }) {
  return (
    <div
      className={[
        'flex flex-col items-center rounded-2xl border-2 p-4 text-center transition-all',
        earned
          ? 'border-brand-amber/60 bg-amber-50/70 dark:bg-amber-950/30 shadow-sm'
          : 'border-surface-border dark:border-surface-dark-border bg-slate-50/70 dark:bg-slate-800/40 opacity-60 grayscale',
      ].join(' ')}
    >
      <div
        className={[
          'mb-2 flex h-14 w-14 items-center justify-center rounded-2xl text-3xl',
          earned ? 'bg-brand-amber/25 ring-2 ring-brand-amber/50' : 'bg-slate-200 dark:bg-slate-700',
        ].join(' ')}
      >
        {icon}
      </div>
      <div className="text-sm font-extrabold text-slate-800 dark:text-slate-100">{name}</div>
      {description && (
        <p className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">{description}</p>
      )}
      {earned && earnedAt && (
        <span className="mt-2 text-[11px] font-bold uppercase text-amber-700 dark:text-amber-400">
          Earned {new Date(earnedAt).toLocaleDateString()}
        </span>
      )}
    </div>
  );
}
