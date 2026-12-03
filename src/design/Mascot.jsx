import React from 'react';
import { motion } from 'framer-motion';
import { usePrefersReducedMotion } from './tokens';

const NAVY = '#1e3a5f';
const NAVY_DARK = '#0f2744';
const NAVY_LIGHT = '#2d4a6f';
const AMBER = '#f59e0b';
const AMBER_DARK = '#d97706';
const SKIN = '#FCD9B6';
const SKIN_DARK = '#E8C29F';

function PixelRect({ x, y, size, color, opacity = 1 }) {
  return <rect x={x} y={y} width={size} height={size} fill={color} opacity={opacity} />;
}

function PixelClaude({ mood, px }) {
  const s = 100 / 16;
  
  const basePixels = [
    { x: 7, y: 0, c: AMBER },
    { x: 8, y: 0, c: AMBER },
    { x: 6, y: 1, c: AMBER },
    { x: 7, y: 1, c: AMBER_DARK },
    { x: 8, y: 1, c: AMBER_DARK },
    { x: 9, y: 1, c: AMBER },
    { x: 5, y: 2, c: NAVY_LIGHT },
    { x: 10, y: 2, c: NAVY_LIGHT },
    { x: 4, y: 3, c: NAVY_LIGHT },
    { x: 11, y: 3, c: NAVY_LIGHT },
    { x: 3, y: 4, c: NAVY },
    { x: 12, y: 4, c: NAVY },
    { x: 2, y: 5, c: NAVY },
    { x: 13, y: 5, c: NAVY },
    { x: 2, y: 6, c: NAVY },
    { x: 13, y: 6, c: NAVY },
    { x: 2, y: 7, c: NAVY },
    { x: 13, y: 7, c: NAVY },
    { x: 2, y: 8, c: NAVY },
    { x: 13, y: 8, c: NAVY },
    { x: 2, y: 9, c: NAVY },
    { x: 13, y: 9, c: NAVY },
    { x: 2, y: 10, c: NAVY },
    { x: 13, y: 10, c: NAVY },
    { x: 2, y: 11, c: NAVY },
    { x: 13, y: 11, c: NAVY },
    { x: 3, y: 12, c: NAVY },
    { x: 12, y: 12, c: NAVY },
    { x: 4, y: 13, c: NAVY_DARK },
    { x: 11, y: 13, c: NAVY_DARK },
    { x: 5, y: 14, c: NAVY_DARK },
    { x: 10, y: 14, c: NAVY_DARK },
    { x: 6, y: 15, c: NAVY_DARK },
    { x: 7, y: 15, c: NAVY_DARK },
    { x: 8, y: 15, c: NAVY_DARK },
    { x: 9, y: 15, c: NAVY_DARK },
  ];

  const facePixels = [];
  if (mood === 'happy' || mood === 'proud' || mood === 'waving') {
    facePixels.push(
      { x: 5, y: 6, c: AMBER }, { x: 6, y: 6, c: AMBER }, { x: 7, y: 6, c: AMBER },
      { x: 5, y: 7, c: AMBER }, { x: 6, y: 7, c: AMBER_DARK }, { x: 7, y: 7, c: AMBER },
      { x: 5, y: 8, c: AMBER }, { x: 6, y: 8, c: AMBER }, { x: 7, y: 8, c: AMBER },
      { x: 9, y: 6, c: AMBER }, { x: 10, y: 6, c: AMBER }, { x: 11, y: 6, c: AMBER },
      { x: 9, y: 7, c: AMBER }, { x: 10, y: 7, c: AMBER_DARK }, { x: 11, y: 7, c: AMBER },
      { x: 9, y: 8, c: AMBER }, { x: 10, y: 8, c: AMBER }, { x: 11, y: 8, c: AMBER },
      { x: 6, y: 10, c: AMBER_DARK }, { x: 7, y: 10, c: AMBER_DARK }, { x: 8, y: 10, c: AMBER_DARK }, { x: 9, y: 10, c: AMBER_DARK }
    );
    if (mood === 'happy' || mood === 'waving') {
      facePixels.push({ x: 7, y: 11, c: AMBER }, { x: 8, y: 11, c: AMBER });
    } else {
      facePixels.push({ x: 6, y: 11, c: AMBER }, { x: 7, y: 11, c: AMBER }, { x: 8, y: 11, c: AMBER }, { x: 9, y: 11, c: AMBER });
    }
  } else if (mood === 'excited' || mood === 'cheering') {
    facePixels.push(
      { x: 5, y: 5, c: AMBER }, { x: 6, y: 5, c: AMBER }, { x: 7, y: 5, c: AMBER },
      { x: 5, y: 6, c: AMBER }, { x: 6, y: 6, c: AMBER_DARK }, { x: 7, y: 6, c: AMBER },
      { x: 5, y: 7, c: AMBER }, { x: 6, y: 7, c: AMBER }, { x: 7, y: 7, c: AMBER },
      { x: 9, y: 5, c: AMBER }, { x: 10, y: 5, c: AMBER }, { x: 11, y: 5, c: AMBER },
      { x: 9, y: 6, c: AMBER }, { x: 10, y: 6, c: AMBER_DARK }, { x: 11, y: 6, c: AMBER },
      { x: 9, y: 7, c: AMBER }, { x: 10, y: 7, c: AMBER }, { x: 11, y: 7, c: AMBER },
      { x: 6, y: 9, c: AMBER }, { x: 7, y: 9, c: AMBER }, { x: 8, y: 9, c: AMBER }, { x: 9, y: 9, c: AMBER },
      { x: 6, y: 10, c: AMBER_DARK }, { x: 7, y: 10, c: AMBER_DARK }, { x: 8, y: 10, c: AMBER_DARK }, { x: 9, y: 10, c: AMBER_DARK },
      { x: 5, y: 11, c: AMBER }, { x: 10, y: 11, c: AMBER }
    );
  } else if (mood === 'thinking') {
    facePixels.push(
      { x: 5, y: 6, c: AMBER }, { x: 6, y: 6, c: AMBER }, { x: 7, y: 6, c: AMBER },
      { x: 5, y: 7, c: AMBER }, { x: 6, y: 7, c: AMBER_DARK }, { x: 7, y: 7, c: AMBER },
      { x: 5, y: 8, c: AMBER }, { x: 6, y: 8, c: AMBER }, { x: 7, y: 8, c: AMBER },
      { x: 10, y: 6, c: AMBER }, { x: 11, y: 6, c: AMBER },
      { x: 10, y: 7, c: AMBER }, { x: 11, y: 7, c: AMBER_DARK },
      { x: 10, y: 8, c: AMBER }, { x: 11, y: 8, c: AMBER },
      { x: 7, y: 10, c: AMBER_DARK }, { x: 8, y: 10, c: AMBER_DARK }
    );
    facePixels.push({ x: 12, y: 5, c: AMBER, o: 0.6 }, { x: 12, y: 6, c: AMBER, o: 0.4 }, { x: 13, y: 4, c: AMBER, o: 0.3 });
  } else if (mood === 'sad') {
    facePixels.push(
      { x: 5, y: 6, c: AMBER }, { x: 6, y: 6, c: AMBER }, { x: 7, y: 6, c: AMBER },
      { x: 5, y: 7, c: AMBER }, { x: 6, y: 7, c: AMBER_DARK }, { x: 7, y: 7, c: AMBER },
      { x: 5, y: 8, c: AMBER }, { x: 6, y: 8, c: AMBER }, { x: 7, y: 8, c: AMBER },
      { x: 9, y: 6, c: AMBER }, { x: 10, y: 6, c: AMBER }, { x: 11, y: 6, c: AMBER },
      { x: 9, y: 7, c: AMBER }, { x: 10, y: 7, c: AMBER_DARK }, { x: 11, y: 7, c: AMBER },
      { x: 9, y: 8, c: AMBER }, { x: 10, y: 8, c: AMBER }, { x: 11, y: 8, c: AMBER },
      { x: 6, y: 11, c: AMBER_DARK }, { x: 7, y: 11, c: AMBER_DARK }, { x: 8, y: 11, c: AMBER_DARK }, { x: 9, y: 11, c: AMBER_DARK }
    );
  }

  const cheekPixels = (mood === 'sad') ? [] : [
    { x: 3, y: 9, c: '#FB7185', o: 0.5 }, { x: 4, y: 9, c: '#FB7185', o: 0.5 },
    { x: 12, y: 9, c: '#FB7185', o: 0.5 }, { x: 11, y: 9, c: '#FB7185', o: 0.5 },
  ];

  const armPixels = (mood === 'cheering' || mood === 'waving') ? [
    { x: 0, y: 4, c: NAVY_LIGHT }, { x: 0, y: 5, c: NAVY_LIGHT }, { x: 1, y: 5, c: NAVY_LIGHT },
    { x: 14, y: 4, c: NAVY_LIGHT }, { x: 15, y: 4, c: NAVY_LIGHT }, { x: 15, y: 5, c: NAVY_LIGHT },
    ...(mood === 'cheering' ? [{ x: 0, y: 3, c: NAVY_LIGHT }, { x: 15, y: 3, c: NAVY_LIGHT }] : []),
  ] : [
    { x: 1, y: 9, c: NAVY_DARK }, { x: 1, y: 10, c: NAVY_DARK },
    { x: 14, y: 9, c: NAVY_DARK }, { x: 14, y: 10, c: NAVY_DARK },
  ];

  const allPixels = [...basePixels, ...facePixels, ...cheekPixels, ...armPixels];

  return (
    <g>
      {allPixels.map((p, i) => (
        <PixelRect key={i} x={p.x * s} y={p.y * s} size={s - 0.5} color={p.c} opacity={p.o || 1} />
      ))}
    </g>
  );
}

export function Mascot({ mood = 'happy', size = 'md', message, className = '' }) {
  const reducedMotion = usePrefersReducedMotion();

  const px = size === 'sm' ? 64 : size === 'lg' ? 132 : size === 'xl' ? 164 : 96;

  const bodyAnim = reducedMotion
    ? {}
    : mood === 'excited' || mood === 'cheering'
    ? { y: [0, -8, 0], rotate: [0, -3, 3, 0] }
    : mood === 'sad'
    ? { y: [0, 2, 0] }
    : { y: [0, -4, 0] };

  const transition =
    mood === 'excited' || mood === 'cheering'
      ? { duration: 0.85, repeat: Infinity, ease: 'easeInOut' }
      : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' };

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <motion.svg
        width={px}
        height={px}
        viewBox="0 0 100 100"
        animate={bodyAnim}
        transition={transition}
        aria-label={`Claude the PathUp mascot looking ${mood}`}
        className="shrink-0 drop-shadow-sm"
      >
        <PixelClaude mood={mood} px={px} />
      </motion.svg>

      {message && (
        <div className="relative rounded-2xl border-2 border-surface-border dark:border-surface-dark-border bg-white dark:bg-surface-dark-card px-4 py-2.5 text-sm font-bold text-slate-700 dark:text-slate-100 shadow-sm">
          {message}
        </div>
      )}
    </div>
  );
}
