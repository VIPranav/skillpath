import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, ArrowRightLeft, GripVertical, ChevronUp, ChevronDown } from 'lucide-react';
import { sound, usePrefersReducedMotion } from '../../design';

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
  if (arr.length > 1 && arr.every((val, idx) => val === items[idx])) {
    [arr[0], arr[1]] = [arr[1], arr[0]];
  }
  return arr;
}

export function OrderStepsGame({
  question,
  value = [],
  onChange,
  disabled = false,
  feedback = null,
}) {
  const reducedMotion = usePrefersReducedMotion();
  const allItems = useMemo(() => (Array.isArray(question?.items) ? question.items : []), [question?.items]);
  const shuffledItems = useMemo(
    () => deterministicShuffle(allItems, String(question?.id || 'order')),
    [allItems, question?.id]
  );
  const correctOrder = feedback?.correctAnswer ?? question?.correct_answer ?? [];

  const orderedItems = Array.isArray(value) ? value : [];
  const availableItems = shuffledItems.filter((item) => !orderedItems.includes(item));

  const addToOrder = (item) => {
    if (disabled) return;
    sound.click();
    onChange?.([...orderedItems, item]);
  };

  const removeFromOrder = (idx) => {
    if (disabled) return;
    sound.click();
    const next = [...orderedItems];
    next.splice(idx, 1);
    onChange?.(next);
  };

  const moveItem = (idx, direction) => {
    if (disabled) return;
    const newIdx = idx + direction;
    if (newIdx < 0 || newIdx >= orderedItems.length) return;
    sound.click();
    const next = [...orderedItems];
    [next[idx], next[newIdx]] = [next[newIdx], next[idx]];
    onChange?.(next);
  };

  const getItemStatus = (item, idx) => {
    if (!feedback) return null;
    const correctIdx = correctOrder.indexOf(item);
    if (correctIdx === -1) return 'wrong';
    return correctIdx === idx ? 'correct' : 'wrong';
  };

  const getItemStyles = (item, idx, isOrdered) => {
    const status = getItemStatus(item, idx);
    if (status === 'correct') {
      return {
        wrapper:
          'border-brand-green bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100 ring-2 ring-brand-green/30',
        num: 'bg-brand-navy text-white border-brand-green',
      };
    }
    if (status === 'wrong') {
      return {
        wrapper:
          'border-brand-red bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100 ring-2 ring-brand-red/30',
        num: 'bg-brand-red text-white border-brand-red',
      };
    }
    if (isOrdered) {
      return {
        wrapper:
          'border-brand-teal bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-100',
        num: 'bg-brand-teal text-white border-brand-teal',
      };
    }
    return {
      wrapper:
        'border-surface-border dark:border-surface-dark-border bg-white dark:bg-surface-dark-card text-slate-800 dark:text-slate-100 hover:border-brand-teal/60 hover:bg-sky-50/50 dark:hover:bg-sky-950/20 shadow-chunky-gray dark:shadow-chunky-dark',
      num: 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-surface-border dark:border-surface-dark-border',
    };
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Available Items Column */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <GripVertical className="h-4 w-4" />
            Available Steps ({availableItems.length})
          </div>
          <div className="space-y-2" role="listbox" aria-label="Available steps to order">
            <AnimatePresence mode="popLayout">
              {availableItems.map((item) => {
                const styles = getItemStyles(item, -1, false);
                return (
                  <motion.button
                    key={item}
                    type="button"
                    disabled={disabled}
                    onClick={() => addToOrder(item)}
                    whileTap={!disabled && !reducedMotion ? { scale: 0.98 } : undefined}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9, x: 50 }}
                    transition={{ duration: 0.2 }}
                    className={[
                      'flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition-all',
                      'focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-teal/40',
                      disabled ? 'cursor-default' : 'cursor-pointer',
                      styles.wrapper,
                    ].join(' ')}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 text-xs font-extrabold ${styles.num}`}
                    >
                      +
                    </span>
                    <span className="flex-1">{item}</span>
                    <ArrowRightLeft className="h-4 w-4 shrink-0 opacity-40" />
                  </motion.button>
                );
              })}
            </AnimatePresence>
            {availableItems.length === 0 && (
              <p className="text-center py-6 text-sm font-bold text-slate-400 dark:text-slate-500">
                All steps ordered! Review your sequence.
              </p>
            )}
          </div>
        </div>

        {/* Your Order Column */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <span className="flex h-5 w-5 items-center justify-center rounded-md bg-brand-teal text-[10px] font-black text-white">
                !
              </span>
              Your Order ({orderedItems.length}/{allItems.length})
            </div>
            {orderedItems.length > 0 && !disabled && !feedback && (
              <button
                type="button"
                onClick={() => onChange?.([])}
                className="text-xs font-bold text-slate-500 hover:text-brand-red transition-colors"
              >
                Clear All
              </button>
            )}
          </div>
          <div className="space-y-2" role="list" aria-label="Your ordered steps">
            <AnimatePresence mode="popLayout">
              {orderedItems.map((item, idx) => {
                const styles = getItemStyles(item, idx, true);
                return (
                  <motion.div
                    key={item}
                    layout
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30, scale: 0.9 }}
                    transition={{ duration: 0.2 }}
                    className={[
                      'flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-sm font-bold transition-all',
                      styles.wrapper,
                    ].join(' ')}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 text-xs font-extrabold ${styles.num}`}
                    >
                      {idx + 1}
                    </span>
                    <span className="flex-1">{item}</span>

                    {feedback ? (
                      <span className="shrink-0">
                        {getItemStatus(item, idx) === 'correct' ? (
                          <Check className="h-5 w-5 text-brand-navy" />
                        ) : (
                          <X className="h-5 w-5 text-brand-red" />
                        )}
                      </span>
                    ) : !disabled ? (
                      <div className="flex items-center gap-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            moveItem(idx, -1);
                          }}
                          disabled={idx === 0}
                          className="rounded-lg p-1 hover:bg-white/50 dark:hover:bg-black/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          aria-label="Move up"
                        >
                          <ChevronUp className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            moveItem(idx, 1);
                          }}
                          disabled={idx === orderedItems.length - 1}
                          className="rounded-lg p-1 hover:bg-white/50 dark:hover:bg-black/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          aria-label="Move down"
                        >
                          <ChevronDown className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeFromOrder(idx);
                          }}
                          className="rounded-lg p-1 hover:bg-rose-100 dark:hover:bg-rose-900/30 text-slate-400 hover:text-brand-red transition-colors ml-1"
                          aria-label="Remove"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ) : null}
                  </motion.div>
                );
              })}
            </AnimatePresence>
            {orderedItems.length === 0 && (
              <p className="text-center py-6 text-sm font-bold text-slate-400 dark:text-slate-500">
                Click items on the left to build your order
              </p>
            )}
          </div>
        </div>
      </div>

      {feedback && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border-2 border-slate-200 dark:border-slate-700 px-4 py-3"
        >
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            Correct Order:
          </p>
          <ol className="flex flex-wrap gap-2">
            {correctOrder.map((item, idx) => (
              <li
                key={idx}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 border border-emerald-300 dark:border-emerald-700 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-navy text-[10px] font-black text-white">
                  {idx + 1}
                </span>
                {item}
              </li>
            ))}
          </ol>
        </motion.div>
      )}

      {!disabled && (
        <p className="text-center text-xs font-bold text-slate-400 dark:text-slate-500">
          Tap items to add them to your order. Use arrows to rearrange.
        </p>
      )}
    </div>
  );
}
