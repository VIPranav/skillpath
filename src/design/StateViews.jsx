import React from 'react';
import { Mascot } from './Mascot';
import { Button } from './Button';

export function LoadingState({ message = 'Loading your path...', className = '' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-4 py-14 text-center ${className}`}
    >
      <Mascot mood="thinking" size="md" />
      <div className="flex items-center gap-2 text-base font-extrabold text-slate-600 dark:text-slate-300">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand-navy border-t-transparent" />
        <span>{message}</span>
      </div>
    </div>
  );
}

export function EmptyState({
  title = 'Nothing here yet',
  description = 'Take your first step to unlock this section.',
  actionLabel,
  onAction,
  mood = 'waving',
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-surface-border dark:border-surface-dark-border bg-slate-50/70 dark:bg-slate-800/30 px-6 py-12 text-center ${className}`}
    >
      <Mascot mood={mood} size="md" />
      <h3 className="mt-4 font-display text-xl font-bold text-slate-800 dark:text-slate-100">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm font-semibold text-slate-500 dark:text-slate-400">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="mt-5" size="md">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'Oops! Something tripped us up',
  message = 'We could not load this right now. Please try again.',
  onRetry,
  className = '',
}) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center rounded-3xl border-2 border-rose-200 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/30 px-6 py-12 text-center ${className}`}
    >
      <Mascot mood="sad" size="md" />
      <h3 className="mt-4 font-display text-xl font-bold text-rose-900 dark:text-rose-200">
        {title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm font-semibold text-rose-700 dark:text-rose-300">
        {message}
      </p>
      {onRetry && (
        <Button onClick={onRetry} variant="danger" className="mt-5" size="md">
          Try Again
        </Button>
      )}
    </div>
  );
}
