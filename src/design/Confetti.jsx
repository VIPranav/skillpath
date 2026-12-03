import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePrefersReducedMotion } from './tokens';

const CONFETTI_COLORS = ['#58CC02', '#1CB0F6', '#FFC800', '#FF9600', '#CE82FF', '#FF4B4B'];

export function Confetti({ active = false, count = 36 }) {
  const reducedMotion = usePrefersReducedMotion();

  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: `${(i * 97) % 100}%`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        delay: (i % 8) * 0.05,
        duration: 1.8 + (i % 5) * 0.25,
        rotate: (i * 45) % 360,
        drift: ((i % 2 === 0 ? 1 : -1) * (20 + (i % 4) * 15)),
        size: i % 3 === 0 ? 10 : 8,
      })),
    [count]
  );

  if (reducedMotion || !active) return null;

  return (
    <AnimatePresence>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
      >
        {pieces.map((p) => (
          <motion.span
            key={p.id}
            initial={{ y: -24, x: 0, opacity: 1, rotate: p.rotate }}
            animate={{
              y: '105vh',
              x: p.drift,
              opacity: [1, 1, 0],
              rotate: p.rotate + 360,
            }}
            transition={{ duration: p.duration, delay: p.delay, ease: 'easeOut' }}
            style={{
              left: p.left,
              backgroundColor: p.color,
              width: p.size,
              height: p.size * 1.4,
            }}
            className="absolute top-0 rounded-sm"
          />
        ))}
      </div>
    </AnimatePresence>
  );
}
