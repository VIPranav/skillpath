import React from 'react';
import { Inbox, Loader2, RotateCcw } from 'lucide-react';
import { Button } from './Button';

export function LoadingState({ message = 'Loading...', className = '' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 py-16 text-center ${className}`}
    >
      <Loader2 className="h-5 w-5 animate-spin text-zinc-400" />
      <p className="text-sm text-zinc-500 dark:text-zinc-400">{message}</p>
    </div>
  );
}

export function EmptyState({
  title,
  message,
  description,
  icon: Icon = Inbox,
  emoji,
  actionLabel,
  onAction,
  children,
  compact = false,
  className = '',
}) {
  const body = description ?? message ?? 'Take your first step to unlock this section.';

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-50/60 px-6 text-center dark:border-zinc-700 dark:bg-zinc-900/40 ${
        compact ? 'py-8' : 'py-12'
      } ${className}`}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-zinc-400 shadow-soft dark:bg-zinc-800 dark:text-zinc-500">
        {emoji ? <span className="text-lg">{emoji}</span> : <Icon className="h-5 w-5" />}
      </div>
      <h3 className="mt-4 text-sm font-semibold text-zinc-800 dark:text-zinc-100">
        {title || 'Nothing here yet'}
      </h3>
      {body && (
        <p className="mt-1.5 max-w-md text-sm leading-6 text-zinc-500 dark:text-zinc-400">{body}</p>
      )}
      {actionLabel && onAction && (
        <Button onClick={onAction} className="mt-5" size="sm">
          {actionLabel}
        </Button>
      )}
      {children && <div className="mt-5">{children}</div>}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  message = 'We could not load this right now. Please try again.',
  onRetry,
  actionLabel,
  onAction,
  className = '',
}) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center rounded-xl border border-rose-200 bg-rose-50/50 px-6 py-12 text-center dark:border-rose-900/70 dark:bg-rose-950/20 ${className}`}
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-rose-500 dark:bg-zinc-900">
        <RotateCcw className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-rose-900 dark:text-rose-200">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-6 text-rose-700 dark:text-rose-300">{message}</p>
      {(onRetry || onAction) && (
        <Button onClick={onRetry || onAction} variant="outline" className="mt-5" size="sm">
          {actionLabel || 'Try again'}
        </Button>
      )}
    </div>
  );
}
