"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LoadingButton } from "./LoadingButton";

type ModalProps = {
  open: boolean;
  title: string;
  description?: string;
  children?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "default" | "danger" | "success";
  loading?: boolean;
  onConfirm?: () => void;
  onClose: () => void;
  showCancel?: boolean;
};

export function Modal({
  open,
  title,
  description,
  children,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "default",
  loading = false,
  onConfirm,
  onClose,
  showCancel = true,
}: ModalProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, loading, onClose]);

  useEffect(() => {
    if (open) panelRef.current?.focus();
  }, [open]);

  const confirmVariant = tone === "danger" ? "danger" : "primary";

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <motion.button
            type="button"
            aria-label="Close dialog"
            className="absolute inset-0 bg-brand-ink/55 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              if (!loading) onClose();
            }}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-md border border-line bg-paper p-6 shadow-[0_30px_80px_rgba(0,0,0,0.28)] outline-none md:p-8"
          >
            <p id={titleId} className="font-display text-2xl text-ink md:text-3xl">
              {title}
            </p>
            {description ? <p className="mt-3 text-sm text-muted">{description}</p> : null}
            {children ? <div className="mt-4 text-sm text-muted">{children}</div> : null}
            <div className="mt-8 flex flex-wrap justify-end gap-3">
              {showCancel ? (
                <button
                  type="button"
                  disabled={loading}
                  onClick={onClose}
                  className="rounded-[2px] border border-line px-5 py-2.5 text-sm text-ink transition hover:border-brass/40 disabled:opacity-60"
                >
                  {cancelLabel}
                </button>
              ) : null}
              {onConfirm ? (
                <LoadingButton
                  type="button"
                  loading={loading}
                  loadingLabel="Please wait…"
                  variant={confirmVariant}
                  onClick={onConfirm}
                >
                  {confirmLabel}
                </LoadingButton>
              ) : null}
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
