import React from 'react';
import { motion } from 'framer-motion';
import { sound } from './sound';
import { usePrefersReducedMotion } from './tokens';

const VARIANT_CLASSES = {
  primary:
    'bg-brand-navy hover:bg-brand-navy-light text-white border-brand-navy-dark shadow-chunky-navy',
  secondary:
    'bg-brand-teal hover:bg-cyan-400 text-white border-cyan-600 shadow-chunky-teal',
  accent:
    'bg-brand-amber hover:bg-amber-400 text-slate-900 border-brand-amber-dark shadow-chunky-amber',
  purple:
    'bg-brand-navy-light hover:bg-[#3d5a7f] text-white border-brand-navy-dark shadow-chunky-navy',
  danger:
    'bg-brand-red hover:bg-[#FF5E5E] text-white border-brand-red-dark shadow-chunky-red',
  gold:
    'bg-brand-amber hover:bg-amber-400 text-slate-900 border-brand-amber-dark shadow-chunky-amber',
  outline:
    'bg-white dark:bg-surface-dark-card hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-100 border-2 border-surface-border dark:border-surface-dark-border shadow-chunky-gray dark:shadow-chunky-dark',
  ghost:
    'bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-transparent shadow-none',
};

const SIZE_CLASSES = {
  sm: 'px-3.5 py-2 text-sm rounded-xl',
  md: 'px-5 py-3 text-base rounded-2xl',
  lg: 'px-7 py-4 text-lg rounded-2xl',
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
  const reducedMotion = usePrefersReducedMotion();
  const isGhost = variant === 'ghost';
  const isDisabled = disabled || loading;

  const handleClick = (e) => {
    if (isDisabled) return;
    if (!silent) sound.click();
    onClick?.(e);
  };

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      onClick={handleClick}
      whileTap={!isDisabled && !reducedMotion && !isGhost ? { y: 3, boxShadow: '0 1px 0 0 rgba(0,0,0,0.2)' } : undefined}
      whileHover={!isDisabled && !reducedMotion ? { scale: 1.01 } : undefined}
      transition={{ duration: 0.08 }}
      className={[
        'inline-flex items-center justify-center gap-2 font-extrabold tracking-wide uppercase select-none',
        'transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-teal/40',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none',
        !isGhost && variant !== 'outline' ? 'border-b-4' : '',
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
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </motion.button>
  );
}
