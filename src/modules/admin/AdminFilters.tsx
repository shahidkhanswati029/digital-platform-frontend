"use client";

import type { ReactNode } from "react";

export function AdminFilters({ children }: { children: ReactNode }) {
  return (
    <div className="mb-6 grid gap-3 border border-line bg-paper p-4 md:grid-cols-2 xl:grid-cols-4">
      {children}
    </div>
  );
}

export function AdminFilterField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block text-xs tracking-wide text-muted">
      {label}
      <div className="mt-2">{children}</div>
    </label>
  );
}

export const adminFilterControlClass =
  "w-full border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-brass";
