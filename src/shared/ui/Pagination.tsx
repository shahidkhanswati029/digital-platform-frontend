"use client";

import { motion } from "framer-motion";

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
};

type PaginationProps = {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
  className?: string;
};

export function scrollPaginatedView() {
  if (typeof window === "undefined") return;
  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  document.querySelectorAll<HTMLElement>("[data-scroll-pane]").forEach((pane) => {
    pane.scrollTo({ top: 0, left: 0, behavior: "auto" });
  });
}

export function Pagination({ meta, onPageChange, className = "" }: PaginationProps) {
  if (!meta || meta.total <= 0) return null;

  const { page, totalPages, total, limit } = meta;
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  function go(next: number) {
    onPageChange(next);
    requestAnimationFrame(() => scrollPaginatedView());
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`mt-8 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between ${className}`}
    >
      <p className="text-xs text-muted">
        Showing {from}–{to} of {total}
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => go(page - 1)}
          className="rounded-[2px] border border-line px-3 py-2 text-xs text-ink transition hover:border-brass/40 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>
        <span className="min-w-[5.5rem] text-center text-xs tracking-wide text-muted">
          Page {page} / {totalPages}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => go(page + 1)}
          className="rounded-[2px] border border-line px-3 py-2 text-xs text-ink transition hover:border-brass/40 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </motion.div>
  );
}
