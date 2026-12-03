import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import { usePrefersReducedMotion } from './tokens';

export function XPCounter({ value = 0, label = 'XP', size = 'md', className = '' }) {
  const reducedMotion = usePrefersReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (reducedMotion || display === value) {
      setDisplay(value);
      return;
    }
    const start = display;
    const diff = value - start;
    const duration = 500;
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
  }, [value, reducedMotion]);

  const sizeCls = size === 'sm' ? 'px-2.5 py-1 text-xs' : size === 'lg' ? 'px-4 py-2 text-base' : 'px-3 py-1.5 text-sm';

  return (
    <motion.div
      key={value}
      animate={reducedMotion ? undefined : { scale: [1, 1.08, 1] }}
      transition={{ duration: 0.25 }}
      className={`inline-flex items-center gap-1.5 rounded-full border-2 border-amber-400 bg-amber-50 dark:bg-amber-950/50 font-extrabold text-amber-700 dark:text-amber-300 ${sizeCls} ${className}`}
    >
      <Zap className="h-4 w-4 fill-brand-amber text-brand-amber-dark" />
      <span>{display.toLocaleString()}</span>
      {label && <span className="text-[11px] uppercase opacity-80">{label}</span>}
    </motion.div>
  );
}
