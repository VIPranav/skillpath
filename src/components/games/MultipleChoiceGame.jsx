import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { sound, usePrefersReducedMotion } from '../../design';

/**
 * Numbered keyboard-accessible multiple choice tiles (supports keys 1-4 and click).
 */
export function MultipleChoiceGame({
  question,
  value = '',
  onChange,
  disabled = false,
  feedback = null,
}) {
  const reducedMotion = usePrefersReducedMotion();
  const options = Array.isArray(question?.options) ? question.options : [];
  const correctAnswer = feedback?.correctAnswer ?? question?.correct_answer;

  useEffect(() => {
    if (disabled || options.length === 0) return;

    const handleKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const num = Number(e.key);
      if (num >= 1 && num <= Math.min(4, options.length)) {
        e.preventDefault();
        sound.click();
        onChange?.(options[num - 1]);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled, options, onChange]);

  const handleSelect = (opt) => {
    if (disabled) return;
    sound.click();
    onChange?.(opt);
  };

  return (
    <div className="space-y-3" role="radiogroup" aria-label={question?.prompt || 'Answer options'}>
      {options.map((option, idx) => {
        const isSelected = String(value) === String(option);
        const isCorrectOption =
          feedback && String(option).trim().toLowerCase() === String(correctAnswer).trim().toLowerCase();
        const isWrongSelected = feedback && isSelected && !feedback.isCorrect;

        let tileStyles =
          'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-100 hover:border-brand-teal/60 hover:bg-zinc-50/50 dark:hover:bg-zinc-950/20 shadow-sm dark:shadow-sm';
        let keycapStyles =
          'border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400';

        if (feedback) {
          if (isCorrectOption) {
            tileStyles =
              'border-brand-green bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-100 ring-2 ring-brand-navy/40 shadow-sm';
            keycapStyles = 'border-brand-green bg-brand-navy text-white';
          } else if (isWrongSelected) {
            tileStyles =
              'border-brand-red bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-100 ring-2 ring-brand-red/40 shadow-sm';
            keycapStyles = 'border-brand-red bg-brand-red text-white';
          } else {
            tileStyles =
              'border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-800/40 text-zinc-400 dark:text-zinc-500 opacity-70';
          }
        } else if (isSelected) {
          tileStyles =
            'border-brand-teal bg-zinc-50 dark:bg-zinc-950/40 text-zinc-950 dark:text-zinc-100 ring-2 ring-brand-teal/40 shadow-sm';
          keycapStyles = 'border-brand-teal bg-brand-teal text-white';
        }

        return (
          <motion.button
            key={`${option}-${idx}`}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={disabled}
            onClick={() => handleSelect(option)}
            whileTap={!disabled && !reducedMotion ? { y: 2 } : undefined}
            className={[
              'group flex w-full items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left transition-all',
              'focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-teal/40',
              disabled ? 'cursor-default' : 'cursor-pointer',
              tileStyles,
            ].join(' ')}
          >
            <span
              className={[
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border-2 text-xs font-semibold transition-colors',
                keycapStyles,
              ].join(' ')}
            >
              {idx + 1}
            </span>

            <span className="flex-1 text-base font-semibold leading-snug">{option}</span>

            {feedback && isCorrectOption && (
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-navy text-white">
                <Check className="h-4 w-4 stroke-[3]" />
              </span>
            )}
            {feedback && isWrongSelected && (
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-red text-white">
                <X className="h-4 w-4 stroke-[3]" />
              </span>
            )}
          </motion.button>
        );
      })}

      {!disabled && (
        <p className="pt-1 text-center text-xs font-semibold text-zinc-400 dark:text-zinc-500">
          Tip: Press keys <kbd className="rounded border border-zinc-300 dark:border-zinc-600 px-1.5 py-0.5 text-[11px]">1</kbd>–
          <kbd className="rounded border border-zinc-300 dark:border-zinc-600 px-1.5 py-0.5 text-[11px]">{Math.min(4, options.length)}</kbd> to select quickly
        </p>
      )}
    </div>
  );
}
