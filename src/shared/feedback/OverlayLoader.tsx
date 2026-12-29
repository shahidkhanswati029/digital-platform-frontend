"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Spinner } from "./Spinner";

type OverlayLoaderProps = {
  open: boolean;
  label?: string;
};

/** Full-screen blocking loader for long API calls. */
export function OverlayLoader({ open, label = "Working…" }: OverlayLoaderProps) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-brand-ink/40 backdrop-blur-[1px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="alert"
          aria-busy="true"
          aria-live="assertive"
        >
          <div className="flex flex-col items-center gap-3 border border-line bg-paper px-8 py-6 shadow-[0_20px_60px_rgba(0,0,0,0.25)]">
            <Spinner size="lg" label={label} />
            <p className="text-xs tracking-[0.18em] text-muted uppercase">{label}</p>
            <p className="text-xs text-muted">Please wait. Do not close this page.</p>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
