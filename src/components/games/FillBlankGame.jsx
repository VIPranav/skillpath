import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Lightbulb } from 'lucide-react';
import { sound, usePrefersReducedMotion } from '../../design';

export function FillBlankGame({
  question,
  value = '',
  onChange,
  disabled = false,
  feedback = null,
}) {
  const reducedMotion = usePrefersReducedMotion();
  const inputRef = useRef(null);
  const template = question?.template || '';
  const hint = question?.hint || '';
  const correctAnswer = feedback?.correctAnswer ?? question?.correct_answer;

  useEffect(() => {
    if (!disabled && inputRef.current) {
      inputRef.current.focus();
    }
  }, [disabled]);

  useEffect(() => {
    if (disabled) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Enter' && inputRef.current === document.activeElement) {
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [disabled]);

  const parts = template.split('___');
  const isCorrect = feedback?.isCorrect === true;
  const isWrong = feedback?.isCorrect === false;

  let inputWrapperCls =
    'inline-flex items-center border-b-3 px-2 py-1 bg-white dark:bg-zinc-800 rounded-lg min-w-[120px] transition-all';
  let inputCls = 'w-full bg-transparent outline-none text-center font-semibold text-base text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400';

  if (feedback) {
    if (isCorrect) {
      inputWrapperCls =
        'inline-flex items-center border-b-3 border-brand-green bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 rounded-xl min-w-[120px] ring-2 ring-brand-green/30';
      inputCls = 'w-full bg-transparent outline-none text-center font-semibold text-base text-emerald-700 dark:text-emerald-300';
    } else {
      inputWrapperCls =
        'inline-flex items-center border-b-3 border-brand-red bg-rose-50 dark:bg-rose-950/40 px-3 py-1.5 rounded-xl min-w-[120px] ring-2 ring-brand-red/30';
      inputCls = 'w-full bg-transparent outline-none text-center font-semibold text-base text-rose-700 dark:text-rose-300';
    }
  }

  return (
    <div className="space-y-4">
      <div
        className="text-lg leading-relaxed text-zinc-800 dark:text-zinc-100"
        role="group"
        aria-label="Fill in the blank"
      >
        {parts.map((part, idx) => {
          const isLast = idx === parts.length - 1;
          if (isLast) {
            return <span key={`part-${idx}`}>{part}</span>;
          }
          return (
            <span key={`part-${idx}`}>
              {part}
              <motion.span
                className={inputWrapperCls}
                animate={
                  reducedMotion
                    ? undefined
                    : isWrong
                    ? { x: [-8, 6, -4, 3, 0] }
                    : isCorrect
                    ? { scale: [1, 1.05, 1] }
                    : undefined
                }
                transition={{ duration: isWrong ? 0.4 : 0.3 }}
              >
                {feedback ? (
                  <span className={inputCls}>
                    {value || (
                      <span className="italic text-zinc-400 dark:text-zinc-500">
                        {correctAnswer}
                      </span>
                    )}
                  </span>
                ) : (
                  <input
                    ref={inputRef}
                    type="text"
                    value={value}
                    onChange={(e) => {
                      sound.click();
                      onChange?.(e.target.value);
                    }}
                    disabled={disabled}
                    placeholder="type answer..."
                    className={`${inputCls} cursor-text`}
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                  />
                )}
                {feedback && (
                  <span className="ml-2 shrink-0">
                    {isCorrect ? (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-navy text-white">
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    ) : (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-red text-white">
                        <X className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    )}
                  </span>
                )}
              </motion.span>
            </span>
          );
        })}
      </div>

      {hint && !feedback && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 px-4 py-3"
        >
          <Lightbulb className="h-5 w-5 shrink-0 mt-0.5 text-amber-500" />
          <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">
            Hint: {hint}
          </p>
        </motion.div>
      )}

      {feedback && !isCorrect && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 px-4 py-3"
        >
          <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">
            Correct answer: <span className="font-semibold">{correctAnswer}</span>
          </p>
        </motion.div>
      )}

      {!disabled && !value && (
        <p className="text-center text-xs font-semibold text-zinc-400 dark:text-zinc-500">
          Type your answer in the blank space above
        </p>
      )}
    </div>
  );
}
