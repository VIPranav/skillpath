import React, { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Sparkles, Info, X } from 'lucide-react';
import { usePrefersReducedMotion } from './tokens';

const ToastContext = createContext({
  push: () => {},
  success: () => {},
  error: () => {},
  xp: () => {},
  info: () => {},
});

let idCounter = 1;

const STYLES = {
  success: { icon: 'text-emerald-600', Icon: CheckCircle2 },
  error: { icon: 'text-rose-600', Icon: AlertCircle },
  xp: { icon: 'text-amber-600', Icon: Sparkles },
  info: { icon: 'text-zinc-500', Icon: Info },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const reducedMotion = usePrefersReducedMotion();

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (message, type = 'info', duration = 3500) => {
      const id = idCounter++;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss]
  );

  const api = {
    push,
    success: (m, d) => push(m, 'success', d),
    error: (m, d) => push(m, 'error', d),
    xp: (m, d) => push(m, 'xp', d),
    info: (m, d) => push(m, 'info', d),
  };

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-20 right-4 z-[60] flex max-w-sm flex-col gap-2 sm:bottom-6"
      >
        <AnimatePresence>
          {toasts.map((t) => {
            const cfg = STYLES[t.type] || STYLES.info;
            const Icon = cfg.Icon;
            return (
              <motion.div
                key={t.id}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 4 }}
                className="pointer-events-auto flex items-start gap-3 rounded-lg border border-zinc-200 bg-white px-4 py-3 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
              >
                <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${cfg.icon}`} />
                <span className="text-sm text-zinc-700 dark:text-zinc-200">{t.message}</span>
                <button
                  type="button"
                  onClick={() => dismiss(t.id)}
                  aria-label="Dismiss notification"
                  className="ml-1 rounded p-0.5 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
