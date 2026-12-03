import { useEffect, useState } from 'react';

export const COLORS = {
  ink: '#18181b',
  'ink-soft': '#3f3f46',
  accent: '#047857',
  amber: '#d97706',
  'amber-dark': '#b45309',
  success: '#059669',
  danger: '#dc2626',
};

export const LEAGUES = {
  bronze: {
    label: 'Bronze',
    color: 'text-amber-700 dark:text-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-950/40',
    emoji: '●',
  },
  silver: {
    label: 'Silver',
    color: 'text-zinc-600 dark:text-zinc-300',
    bg: 'bg-zinc-100 dark:bg-zinc-800',
    emoji: '●',
  },
  gold: {
    label: 'Gold',
    color: 'text-amber-700 dark:text-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-950/40',
    emoji: '●',
  },
  platinum: {
    label: 'Platinum',
    color: 'text-zinc-700 dark:text-zinc-200',
    bg: 'bg-zinc-100 dark:bg-zinc-800',
    emoji: '●',
  },
  diamond: {
    label: 'Diamond',
    color: 'text-emerald-700 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    emoji: '●',
  },
};

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}
