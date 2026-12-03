import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Link2, RotateCcw, X } from 'lucide-react';
import { sound, usePrefersReducedMotion } from '../../design';

const PAIR_COLORS = [
  {
    bg: 'bg-sky-50 dark:bg-sky-950/50',
    border: 'border-brand-teal',
    badge: 'bg-brand-teal text-white',
    text: 'text-sky-900 dark:text-sky-100',
  },
  {
    bg: 'bg-purple-50 dark:bg-purple-950/50',
    border: 'border-brand-navy-light',
    badge: 'bg-brand-navy-light text-white',
    text: 'text-purple-900 dark:text-purple-100',
  },
  {
    bg: 'bg-amber-50 dark:bg-amber-950/50',
    border: 'border-brand-amber',
    badge: 'bg-brand-amber text-white',
    text: 'text-amber-900 dark:text-amber-100',
  },
  {
    bg: 'bg-teal-50 dark:bg-teal-950/50',
    border: 'border-brand-teal',
    badge: 'bg-teal-500 text-white',
    text: 'text-teal-900 dark:text-teal-100',
  },
  {
    bg: 'bg-yellow-50 dark:bg-yellow-950/50',
    border: 'border-brand-amber',
    badge: 'bg-brand-amber-dark text-white',
    text: 'text-yellow-900 dark:text-yellow-100',
  },
];

function deterministicShuffle(items, seedStr = '') {
  const arr = [...items];
  let seed = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) % 100000;
  }
  for (let i = arr.length - 1; i > 0; i -= 1) {
    seed = (seed * 9301 + 49297) % 233280;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Avoid exact same order if more than 1 item
  if (arr.length > 1 && arr.every((val, idx) => val === items[idx])) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

/**
 * Two-column interactive pair matching game.
 * Click left then click right (or vice versa) to pair; click a paired item to unlink.
 */
export function MatchPairsGame({
  question,
  value = {},
  onChange,
  disabled = false,
  feedback = null,
}) {
  const reducedMotion = usePrefersReducedMotion();
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [selectedRight, setSelectedRight] = useState(null);

  const pairs = useMemo(() => (Array.isArray(question?.pairs) ? question.pairs : []), [question?.pairs]);
  const leftItems = useMemo(() => pairs.map((p) => p.left), [pairs]);
  const rightItems = useMemo(
    () => deterministicShuffle(pairs.map((p) => p.right), String(question?.id || 'pairs')),
    [pairs, question?.id]
  );

  const currentMap = value && typeof value === 'object' ? value : {};
  const correctMap = feedback?.correctAnswer ?? question?.correct_answer ?? {};

  // Build reverse map right -> left and stable pair color index per left item
  const { rightToLeft, leftColorIndex } = useMemo(() => {
    const rtl = {};
    const lci = {};
    leftItems.forEach((left, idx) => {
      const right = currentMap[left];
      if (right) {
        rtl[right] = left;
      }
      lci[left] = idx % PAIR_COLORS.length;
    });
    return { rightToLeft: rtl, leftColorIndex: lci };
  }, [currentMap, leftItems]);

  const unlinkLeft = (left) => {
    if (disabled) return;
    const next = { ...currentMap };
    delete next[left];
    sound.click();
    onChange?.(next);
  };

  const linkPair = (left, right) => {
    if (disabled) return;
    const next = { ...currentMap };
    // Ensure 1-to-1: remove any previous mapping using `right`
    Object.keys(next).forEach((k) => {
      if (next[k] === right) delete next[k];
    });
    next[left] = right;
    sound.click();
    setSelectedLeft(null);
    setSelectedRight(null);
    onChange?.(next);
  };

  const handleLeftClick = (left) => {
    if (disabled) return;
    if (currentMap[left]) {
      unlinkLeft(left);
      return;
    }
    if (selectedRight) {
      linkPair(left, selectedRight);
      return;
    }
    sound.click();
    setSelectedLeft((prev) => (prev === left ? null : left));
  };

  const handleRightClick = (right) => {
    if (disabled) return;
    const pairedLeft = rightToLeft[right];
    if (pairedLeft) {
      unlinkLeft(pairedLeft);
      return;
    }
    if (selectedLeft) {
      linkPair(selectedLeft, right);
      return;
    }
    sound.click();
    setSelectedRight((prev) => (prev === right ? null : right));
  };

  const handleReset = () => {
    if (disabled) return;
    sound.click();
    setSelectedLeft(null);
    setSelectedRight(null);
    onChange?.({});
  };

  const pairedCount = Object.keys(currentMap).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        <span>
          {pairedCount} / {leftItems.length} pairs linked
        </span>
        {!disabled && pairedCount > 0 && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-full border border-surface-border dark:border-surface-dark-border px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear pairs
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Left column */}
        <div className="space-y-2.5" role="group" aria-label="Concepts">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Term
          </div>
          {leftItems.map((left, idx) => {
            const isPaired = Boolean(currentMap[left]);
            const isSelected = selectedLeft === left;
            const color = PAIR_COLORS[leftColorIndex[left] ?? 0];
            const isPairCorrect = feedback && currentMap[left] === correctMap[left];
            const isPairWrong = feedback && currentMap[left] && currentMap[left] !== correctMap[left];

            let cls =
              'border-surface-border dark:border-surface-dark-border bg-white dark:bg-surface-dark-card text-slate-800 dark:text-slate-100 hover:border-brand-teal/60';
            if (feedback) {
              if (isPairCorrect) {
                cls = 'border-brand-green bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100';
              } else if (isPairWrong || !currentMap[left]) {
                cls = 'border-brand-red bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100';
              }
            } else if (isPaired) {
              cls = `${color.border} ${color.bg} ${color.text}`;
            } else if (isSelected) {
              cls =
                'border-brand-teal bg-sky-50 dark:bg-sky-950/50 text-sky-950 dark:text-sky-100 ring-2 ring-brand-teal/40';
            }

            return (
              <motion.button
                key={left}
                type="button"
                disabled={disabled}
                onClick={() => handleLeftClick(left)}
                whileTap={!disabled && !reducedMotion ? { scale: 0.98 } : undefined}
                aria-pressed={isSelected || isPaired}
                aria-label={`${left}${isPaired ? `, paired with ${currentMap[left]}. Click to unlink.` : ''}`}
                className={[
                  'flex w-full items-center justify-between gap-2.5 rounded-2xl border-2 px-4 py-3 text-left text-sm font-extrabold transition-all',
                  'focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-teal/40',
                  disabled ? 'cursor-default' : 'cursor-pointer',
                  cls,
                ].join(' ')}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={[
                      'flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold',
                      isPaired && !feedback
                        ? color.badge
                        : isSelected
                        ? 'bg-brand-teal text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400',
                    ].join(' ')}
                  >
                    {idx + 1}
                  </span>
                  <span>{left}</span>
                </div>

                {feedback ? (
                  isPairCorrect ? (
                    <Check className="h-4 w-4 shrink-0 text-brand-navy" />
                  ) : (
                    <X className="h-4 w-4 shrink-0 text-brand-red" />
                  )
                ) : isPaired ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold opacity-80">
                    <Link2 className="h-3.5 w-3.5" />
                    Linked
                  </span>
                ) : null}
              </motion.button>
            );
          })}
        </div>

        {/* Right column */}
        <div className="space-y-2.5" role="group" aria-label="Definitions">
          <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Matches With
          </div>
          {rightItems.map((right) => {
            const pairedLeft = rightToLeft[right];
            const isPaired = Boolean(pairedLeft);
            const isSelected = selectedRight === right;
            const leftIdx = pairedLeft ? leftItems.indexOf(pairedLeft) : -1;
            const color = pairedLeft ? PAIR_COLORS[leftColorIndex[pairedLeft] ?? 0] : null;

            const isPairCorrect = feedback && pairedLeft && correctMap[pairedLeft] === right;
            const isPairWrong = feedback && (!pairedLeft || correctMap[pairedLeft] !== right);

            let cls =
              'border-surface-border dark:border-surface-dark-border bg-white dark:bg-surface-dark-card text-slate-800 dark:text-slate-100 hover:border-brand-teal/60';
            if (feedback) {
              if (isPairCorrect) {
                cls = 'border-brand-green bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100';
              } else if (isPairWrong) {
                cls = 'border-brand-red bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100';
              }
            } else if (isPaired && color) {
              cls = `${color.border} ${color.bg} ${color.text}`;
            } else if (isSelected) {
              cls =
                'border-brand-teal bg-sky-50 dark:bg-sky-950/50 text-sky-950 dark:text-sky-100 ring-2 ring-brand-teal/40';
            }

            return (
              <motion.button
                key={right}
                type="button"
                disabled={disabled}
                onClick={() => handleRightClick(right)}
                whileTap={!disabled && !reducedMotion ? { scale: 0.98 } : undefined}
                aria-pressed={isSelected || isPaired}
                aria-label={`${right}${isPaired ? `, paired with ${pairedLeft}. Click to unlink.` : ''}`}
                className={[
                  'flex w-full items-center justify-between gap-2.5 rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition-all',
                  'focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-teal/40',
                  disabled ? 'cursor-default' : 'cursor-pointer',
                  cls,
                ].join(' ')}
              >
                <span>{right}</span>
                {isPaired && color && !feedback && (
                  <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${color.badge}`}>
                    {leftIdx + 1}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {!disabled && (
        <p className="text-center text-xs font-bold text-slate-400 dark:text-slate-500">
          Select a term on the left, then tap its matching card on the right. Tap a linked card to unlink it.
        </p>
      )}
    </div>
  );
}
