import React from 'react';
import { sound } from './sound';

const VARIANT_CLASSES = {
  primary:
    'bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white border border-transparent',
  secondary:
    'bg-emerald-700 text-white hover:bg-emerald-800 border border-transparent',
  accent:
    'bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-900',
  purple:
    'bg-emerald-700 text-white hover:bg-emerald-800 border border-transparent',
  danger:
    'bg-red-600 text-white hover:bg-red-700 border border-transparent',
  gold:
    'bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-900',
  outline:
    'bg-white text-zinc-700 hover:bg-zinc-50 border border-zinc-300 dark:bg-zinc-900 dark:text-zinc-200 dark:border-zinc-700 dark:hover:bg-zinc-800',
  ghost:
    'bg-transparent text-zinc-600 hover:bg-zinc-100 border border-transparent dark:text-zinc-300 dark:hover:bg-zinc-800',
};

const SIZE_CLASSES = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm rounded-lg gap-2',
  lg: 'h-11 px-5 text-sm rounded-lg gap-2',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  disabled = false,
  silent = false,
  className = '',
  onClick,
  type = 'button',
  ...props
}) {
  const isDisabled = disabled || loading;

  const handleClick = (e) => {
    if (isDisabled) return;
    if (!silent) sound.click();
    onClick?.(e);
  };

  return (
    <button
      type={type}
      disabled={isDisabled}
      onClick={handleClick}
      className={[
        'inline-flex select-none items-center justify-center font-medium transition-colors',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950',
        'disabled:cursor-not-allowed disabled:opacity-50',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}
