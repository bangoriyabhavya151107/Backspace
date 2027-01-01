import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Award, Brain, Flame, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AchievementToast: React.FC = () => {
  const { activeToasts, dismissToast } = useApp();

  if (activeToasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      aria-live="polite"
      aria-label="Achievement notifications"
    >
      <AnimatePresence initial={false}>
        {activeToasts.map((toast) => {
          const Icon =
            toast.kind === 'badge'
              ? Award
              : toast.kind === 'daily'
              ? Flame
              : toast.kind === 'quiz'
              ? Brain
              : Sparkles;

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="pointer-events-auto paper-card border-[var(--ink)] p-3.5 flex items-start gap-3"
              role="status"
            >
              <span className="keycap-accent px-2.5 py-1.5 text-xs font-bold shrink-0">
                {toast.glyph}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 mono-label text-[10px] text-[var(--accent-ink)]">
                  <Icon className="w-3 h-3 shrink-0" />
                  <span>
                    {toast.kind === 'badge'
                      ? 'BADGE UNLOCKED'
                      : toast.kind === 'level'
                      ? 'LEVEL UP'
                      : toast.kind === 'daily'
                      ? 'DAILY MISSION'
                      : toast.kind === 'quiz'
                      ? 'QUIZ BONUS'
                      : 'MASTERED'}
                  </span>
                </div>
                <div className="font-display font-bold text-sm text-[var(--ink)] truncate mt-0.5">
                  {toast.title}
                </div>
                <div className="text-xs text-[var(--text-muted)] truncate">
                  {toast.subtitle}
                </div>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="text-[var(--text-muted)] hover:text-[var(--ink)] p-0.5 shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
