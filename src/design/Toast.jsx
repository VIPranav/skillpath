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
  success: {
    wrap: 'bg-emerald-500 text-white border-emerald-700',
    Icon: CheckCircle2,
  },
  error: {
    wrap: 'bg-brand-red text-white border-brand-red-dark',
    Icon: AlertCircle,
  },
  xp: {
    wrap: 'bg-brand-amber text-slate-900 border-brand-amber-dark',
    Icon: Sparkles,
  },
  info: {
    wrap: 'bg-brand-teal text-white border-cyan-700',
    Icon: Info,
  },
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
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.94 }}
                className={`pointer-events-auto flex items-center gap-3 rounded-2xl border-b-4 px-4 py-3 font-bold shadow-lg ${cfg.wrap}`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="text-sm">{t.message}</span>
                <button
                  type="button"
                  onClick={() => dismiss(t.id)}
                  aria-label="Dismiss notification"
                  className="ml-2 rounded-lg p-0.5 opacity-80 hover:opacity-100"
                >
                  <X className="h-4 w-4" />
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
