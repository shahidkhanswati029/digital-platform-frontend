"use client";

import Link from "next/link";
import type { PaginationMeta } from "./Pagination";

type PaginationLinksProps = {
  meta: PaginationMeta;
  prevHref: string | null;
  nextHref: string | null;
};

export function PaginationLinks({ meta, prevHref, nextHref }: PaginationLinksProps) {
  if (!meta || meta.total <= 0) return null;

  const { page, totalPages, total, limit } = meta;
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  function goTop() {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }

  return (
    <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-muted">
        Showing {from}–{to} of {total}
      </p>
      <div className="flex items-center gap-2">
        {prevHref ? (
          <Link
            href={prevHref}
            onClick={goTop}
            className="rounded-[2px] border border-line px-3 py-2 text-xs text-ink transition hover:border-brass/40"
          >
            Previous
          </Link>
        ) : (
          <span className="rounded-[2px] border border-line px-3 py-2 text-xs opacity-40">
            Previous
          </span>
        )}
        <span className="min-w-[5.5rem] text-center text-xs tracking-wide text-muted">
          Page {page} / {totalPages}
        </span>
        {nextHref ? (
          <Link
            href={nextHref}
            onClick={goTop}
            className="rounded-[2px] border border-line px-3 py-2 text-xs text-ink transition hover:border-brass/40"
          >
            Next
          </Link>
        ) : (
          <span className="rounded-[2px] border border-line px-3 py-2 text-xs opacity-40">
            Next
          </span>
        )}
      </div>
    </div>
  );
}
