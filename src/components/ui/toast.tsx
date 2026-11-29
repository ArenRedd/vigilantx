"use client";

import { createContext, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, CheckCircle2, X } from "lucide-react";
import { prefersReducedMotion } from "@/components/ui-custom/motion";
import { cn } from "@/lib/utils";

type ToastTone = "default" | "success" | "warning";
type Toast = {
  id: string;
  title: string;
  description?: string;
  tone: ToastTone;
};

type ToastInput = {
  title: string;
  description?: string;
  tone?: ToastTone;
};

const toneIcon: Record<ToastTone, React.ReactNode> = {
  default: <Bell className="size-4" />,
  success: <CheckCircle2 className="size-4" />,
  warning: <Bell className="size-4" />,
};

const toneColor: Record<ToastTone, string> = {
  default: "text-accent-primary",
  success: "text-accent-success",
  warning: "text-accent-warning",
};

type ToastApi = {
  toast: (t: ToastInput) => void;
  dismiss: (id: string) => void;
};

const ToastContext = createContext<ToastApi>({
  toast: () => {},
  dismiss: () => {},
});

export const useToast = () => useContext(ToastContext);

/**
 * Minimal glass toast system: slides in from the bottom-right corner with the
 * same spring used by the nav indicator, auto-dismisses, and can be dismissed
 * per-toast. Lives at the app-shell level so any page can call useToast().
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback(
    (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id)),
    [],
  );

  const toast = useCallback(
    (input: ToastInput) => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [
        ...prev.slice(-3),
        { id, tone: "default", ...input },
      ]);
      window.setTimeout(() => dismiss(id), 4200);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      {/* Toast stack — bottom-right corner */}
      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-[80] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-4">
        <AnimatePresence initial={false}>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout={!prefersReducedMotion}
              initial={{
                opacity: 0,
                x: prefersReducedMotion ? 0 : 48,
                scale: 0.96,
              }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{
                opacity: 0,
                x: prefersReducedMotion ? 0 : 48,
                scale: 0.96,
              }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl glass-surface px-4 py-3"
            >
              <span className={cn("mt-0.5 shrink-0", toneColor[t.tone])}>
                {toneIcon[t.tone]}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-text-primary">
                  {t.title}
                </p>
                {t.description && (
                  <p className="mt-0.5 text-[12px] text-text-muted">
                    {t.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismiss(t.id)}
                className="flex size-5 shrink-0 items-center justify-center rounded text-text-faint transition hover:text-text-primary active:scale-95"
              >
                <X className="size-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}