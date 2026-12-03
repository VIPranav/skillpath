import React from 'react';
import { motion } from 'framer-motion';
import { usePrefersReducedMotion } from './tokens';

const VARIANT_STYLES = {
  default:
    'bg-white dark:bg-surface-dark-card border-2 border-surface-border dark:border-surface-dark-border',
  elevated:
    'bg-white dark:bg-surface-dark-card border-2 border-surface-border dark:border-surface-dark-border shadow-chunky-gray dark:shadow-chunky-dark',
  tinted:
    'bg-slate-50 dark:bg-slate-800/60 border-2 border-surface-border dark:border-surface-dark-border',
  success:
    'bg-emerald-50 dark:bg-emerald-950/40 border-2 border-brand-navy/60 text-emerald-950 dark:text-emerald-100',
  danger:
    'bg-rose-50 dark:bg-rose-950/40 border-2 border-brand-red/60 text-rose-950 dark:text-rose-100',
  warning:
    'bg-amber-50 dark:bg-amber-950/40 border-2 border-brand-amber/60 text-amber-950 dark:text-amber-100',
};

const PADDING_STYLES = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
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
  const reducedMotion = usePrefersReducedMotion();
  const Component = interactive ? motion.div : 'div';

  const motionProps = interactive
    ? {
        whileHover: reducedMotion ? undefined : { y: -2 },
        whileTap: reducedMotion ? undefined : { y: 1 },
        role: onClick ? 'button' : undefined,
        tabIndex: onClick ? 0 : undefined,
        onKeyDown: onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick(e);
              }
            }
          : undefined,
      }
    : {};

  return (
    <Component
      onClick={onClick}
      className={[
        'rounded-3xl transition-colors',
        VARIANT_STYLES[variant] || VARIANT_STYLES.default,
        PADDING_STYLES[padding] || PADDING_STYLES.md,
        interactive ? 'cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-teal/40' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...motionProps}
      {...props}
    >
      {children}
    </Component>
  );
}
