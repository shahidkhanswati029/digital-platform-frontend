"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";

export type ToastTone = "success" | "error" | "info";

export type ToastInput = {
  title?: string;
  message: string;
  tone?: ToastTone;
  durationMs?: number;
};

type ToastItem = ToastInput & {
  id: string;
  tone: ToastTone;
};

type ToastContextValue = {
  push: (toast: ToastInput) => string;
  success: (message: string, title?: string) => string;
  error: (message: string, title?: string) => string;
  info: (message: string, title?: string) => string;
  dismiss: (id: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

let toastSeq = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (toast: ToastInput) => {
      const id = `toast_${++toastSeq}_${Date.now()}`;
      const item: ToastItem = {
        id,
        message: toast.message,
        title: toast.title,
        tone: toast.tone || "info",
        durationMs: toast.durationMs ?? 4200,
      };
      setToasts((prev) => [...prev.slice(-4), item]);
      window.setTimeout(() => dismiss(id), item.durationMs);
      return id;
    },
    [dismiss]
  );

  const value = useMemo<ToastContextValue>(
    () => ({
      push,
      dismiss,
      success: (message, title = "Success") => push({ message, title, tone: "success" }),
      error: (message, title = "Something went wrong") =>
        push({ message, title, tone: "error", durationMs: 7000 }),
      info: (message, title = "Notice") => push({ message, title, tone: "info" }),
    }),
    [push, dismiss]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 top-20 z-[100] flex flex-col items-end gap-3 px-4 md:top-24 md:px-6"
        aria-live="polite"
        aria-relevant="additions"
        role="status"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: -12, x: 24 }}
              animate={{ opacity: 1, y: 0, x: 0 }}
              exit={{ opacity: 0, x: 28, transition: { duration: 0.2 } }}
              className={`pointer-events-auto w-full max-w-sm border bg-paper p-4 shadow-[0_18px_50px_rgba(12,11,10,0.16)] ${toneBorder(toast.tone)}`}
              role={toast.tone === "error" ? "alert" : "status"}
            >
              <div className="flex items-start gap-3">
                <ToneMark tone={toast.tone} />
                <div className="min-w-0 flex-1">
                  {toast.title ? (
                    <p className="text-sm font-semibold text-ink">{toast.title}</p>
                  ) : null}
                  <p className="mt-0.5 text-sm leading-relaxed text-ink/80">{toast.message}</p>
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(toast.id)}
                  className="text-muted transition hover:text-ink"
                  aria-label="Dismiss notification"
                >
                  ×
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}

function toneBorder(tone: ToastTone) {
  if (tone === "success") return "border-brass/50";
  if (tone === "error") return "border-red-700/40";
  return "border-line";
}

function ToneMark({ tone }: { tone: ToastTone }) {
  const color =
    tone === "success" ? "bg-brass" : tone === "error" ? "bg-red-700" : "bg-muted";
  return <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${color}`} aria-hidden />;
}
