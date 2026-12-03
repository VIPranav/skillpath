import React, { useEffect, useState } from 'react';
import { Zap } from 'lucide-react';
import { usePrefersReducedMotion } from './tokens';

export function XPCounter({ value, xp, label = 'XP', size = 'md', showLabel = true, className = '' }) {
  const reducedMotion = usePrefersReducedMotion();
  const target = Number(value ?? xp ?? 0);
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    if (reducedMotion || display === target) {
      setDisplay(target);
      return;
    }
    const start = display;
    const diff = target - start;
    const duration = 400;
    const startTime = performance.now();
    let raf;

    const tick = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(start + diff * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, reducedMotion]);

  const sizeCls =
    size === 'sm' ? 'h-7 px-2 text-[11px]' : size === 'lg' ? 'h-9 px-3 text-sm' : 'h-8 px-2.5 text-xs';

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-md bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 ${sizeCls} ${className}`}
    >
      <Zap className="h-3.5 w-3.5 fill-current" />
      <span className="font-semibold tabular-nums">{display.toLocaleString()}</span>
      {label && showLabel && <span className="text-[10px] font-medium opacity-70">{label}</span>}
    </div>
  );
}
