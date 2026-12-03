import React from 'react';

const VARIANT_STYLES = {
  default:
    'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800',
  elevated:
    'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm',
  tinted:
    'bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800',
  success:
    'bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-900 text-emerald-950 dark:text-emerald-100',
  danger:
    'bg-rose-50/70 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900 text-rose-950 dark:text-rose-100',
  warning:
    'bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-900 text-amber-950 dark:text-amber-100',
};

const PADDING_STYLES = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6 sm:p-7',
};

export function Card({
  children,
  variant = 'default',
  padding = 'md',
  interactive = false,
  className = '',
  onClick,
  ...props
}) {
  const Component = interactive ? 'button' : 'div';

  return (
    <Component
      onClick={onClick}
      type={interactive ? 'button' : undefined}
      className={[
        'rounded-xl transition-colors',
        VARIANT_STYLES[variant] || VARIANT_STYLES.default,
        PADDING_STYLES[padding] || PADDING_STYLES.md,
        interactive
          ? 'w-full cursor-pointer text-left hover:border-zinc-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/30 dark:hover:border-zinc-700'
          : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </Component>
  );
}
