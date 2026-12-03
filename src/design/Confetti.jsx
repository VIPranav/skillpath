import React from 'react';
import { motion } from 'framer-motion';
import { usePrefersReducedMotion } from './tokens';

const CONFETTI_COLORS = ['#047857', '#d97706', '#a1a1aa', '#18181b', '#34d399'];

export function Confetti({ active = true, count = 24 }) {
  const reducedMotion = usePrefersReducedMotion();
  if (reducedMotion || !active) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[70] overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <motion.span
          key={i}
          initial={{ y: -24, opacity: 1 }}
          animate={{ y: '105vh', opacity: 0, rotate: 360 }}
          transition={{
            duration: 2 + (i % 4) * 0.25,
            delay: (i % 8) * 0.04,
            ease: 'easeOut',
          }}
          style={{
            left: `${(i * 97) % 100}%`,
            backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            width: i % 3 === 0 ? 6 : 5,
            height: (i % 3 === 0 ? 6 : 5) * 1.6,
          }}
          className="absolute top-0 rounded-sm"
        />
      ))}
    </div>
  );
}
