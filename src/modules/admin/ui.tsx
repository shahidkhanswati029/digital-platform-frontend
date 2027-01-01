"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export function AdminPageIntro({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="mb-8"
    >
      <p className="text-[11px] tracking-[0.22em] text-brass">{eyebrow}</p>
      <h1 className="mt-2 font-display text-4xl text-ink md:text-5xl">{title}</h1>
      <p className="mt-3 max-w-2xl text-sm text-muted md:text-base">{subtitle}</p>
    </motion.div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  index = 0,
}: {
  label: string;
  value: string | number;
  hint?: string;
  index?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: 0.06 * index, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      whileHover={reduce ? undefined : { y: -4, transition: { duration: 0.25 } }}
      className="relative overflow-hidden border border-line bg-paper p-5 shadow-[0_10px_30px_rgba(12,11,10,0.04)]"
    >
      <motion.div
        aria-hidden
        className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-brass/10"
        animate={reduce ? undefined : { scale: [1, 1.15, 1] }}
        transition={{ duration: 5 + index, repeat: Infinity, ease: "easeInOut" }}
      />
      <p className="text-[11px] tracking-[0.18em] text-muted">{label}</p>
      <p className="mt-3 font-display text-4xl text-ink">{value}</p>
      {hint ? <p className="mt-2 text-xs text-muted">{hint}</p> : null}
    </motion.article>
  );
}

export function Panel({
  title,
  children,
  action,
  delay = 0,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="border border-line bg-paper"
    >
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="font-display text-2xl text-ink">{title}</h2>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </motion.section>
  );
}

export function StatusPill({ status }: { status: string }) {
  const tone =
    status === "APPROVED" || status === "SCHEDULED" || status === "ACTIVE" || status === "Published"
      ? "border-brass/40 bg-brass/10 text-leather"
      : status === "REJECTED" || status === "CANCELLED" || status === "Unpublished"
        ? "border-red-700/30 bg-red-700/10 text-red-800"
        : status === "UNDER_REVIEW" || status === "DRAFT"
          ? "border-line bg-mist text-muted"
          : "border-line bg-paper text-ink";

  return (
    <span className={`inline-flex rounded-[2px] border px-2 py-1 text-[11px] tracking-wide ${tone}`}>
      {status.replaceAll("_", " ")}
    </span>
  );
}

export function EmptyState({ message }: { message: string }) {
  return <p className="text-sm text-muted">{message}</p>;
}
