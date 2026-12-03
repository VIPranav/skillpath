import { useEffect, useState } from 'react';

export const COLORS = {
  navy: '#1e3a5f',
  'navy-dark': '#0f2744',
  'navy-light': '#2d4a6f',
  amber: '#f59e0b',
  'amber-dark': '#d97706',
  teal: '#06b6d4',
  slate: '#64748b',
  'slate-light': '#94a3b8',
  success: '#10b981',
  danger: '#ef4444',
};

export const LEAGUES = {
  bronze: { label: 'Bronze', color: 'text-amber-700 dark:text-amber-400', bg: 'bg-amber-100 dark:bg-amber-950/60', emoji: '🥉' },
  silver: { label: 'Silver', color: 'text-slate-600 dark:text-slate-300', bg: 'bg-slate-100 dark:bg-slate-800', emoji: '🥈' },
  gold: { label: 'Gold', color: 'text-yellow-600 dark:text-yellow-400', bg: 'bg-yellow-100 dark:bg-yellow-950/60', emoji: '🥇' },
  platinum: { label: 'Platinum', color: 'text-cyan-600 dark:text-cyan-400', bg: 'bg-cyan-100 dark:bg-cyan-950/60', emoji: '💠' },
  diamond: { label: 'Diamond', color: 'text-sky-500 dark:text-sky-300', bg: 'bg-sky-100 dark:bg-sky-950/60', emoji: '💎' },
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
