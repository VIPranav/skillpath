import React from 'react';

const BADGE_VARIANTS = {
  green: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  blue: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  success: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  info: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
  orange: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  warning: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  gold: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  purple: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
  red: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
  danger: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
  neutral: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
  default: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
  common: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
  rare: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
  epic: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
  legendary: 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900',
};

export function Badge({ children, variant = 'neutral', icon, className = '', size }) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium',
        size === 'lg' ? 'px-2.5 py-1 text-xs' : '',
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral,
        className,
      ].join(' ')}
    >
      {icon && <span aria-hidden="true">{icon}</span>}
      {children}
    </span>
  );
}

export function AchievementBadge({ name, description, icon = '🏆', earned = true, earnedAt }) {
  return (
    <div
      className={[
        'flex flex-col items-center rounded-xl border p-4 text-center transition-colors',
        earned
          ? 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
          : 'border-zinc-200 bg-zinc-50 opacity-60 grayscale dark:border-zinc-800 dark:bg-zinc-900/40',
      ].join(' ')}
    >
      <div
        className={[
          'mb-2 flex h-12 w-12 items-center justify-center rounded-lg text-2xl',
          earned ? 'bg-amber-50 dark:bg-amber-950/40' : 'bg-zinc-100 dark:bg-zinc-800',
        ].join(' ')}
      >
        {icon}
      </div>
      <div className="text-sm font-medium text-zinc-800 dark:text-zinc-100">{name}</div>
      {description && (
        <p className="mt-1 text-xs leading-5 text-zinc-500 dark:text-zinc-400">{description}</p>
      )}
      {earned && earnedAt && (
        <span className="mt-2 text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
          Earned {new Date(earnedAt).toLocaleDateString()}
        </span>
      )}
    </div>
  );
}
