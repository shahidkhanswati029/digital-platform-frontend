"use client";

import { useCallback, useEffect, useState } from "react";
import { adminApi } from "@/modules/admin/api";
import { AdminPageIntro, EmptyState } from "@/modules/admin/ui";
import { AdminFilterField, AdminFilters, adminFilterControlClass } from "@/modules/admin/AdminFilters";
import { PageLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";
import { Pagination, type PaginationMeta } from "@/shared/ui/Pagination";

type AuditRow = {
  id: string;
  actorEmail: string;
  action: string;
  resource: string;
  summary: string;
  createdAt: string;
};

export default function AdminAuditPage() {
  const toast = useToast();
  const [rows, setRows] = useState<AuditRow[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await adminApi.audit({ page, limit: 20, q: q.trim() || undefined });
      setRows(result.data as AuditRow[]);
      setMeta(result.meta);
    } catch (err) {
      toast.error(userFacingError(err, "Failed to load audit log"));
    } finally {
      setLoading(false);
    }
  }, [page, q, toast]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <AdminPageIntro eyebrow="System" title="Audit log" subtitle="Who changed users, content, media, and settings." />
      <AdminFilters>
        <AdminFilterField label="Search">
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} className={adminFilterControlClass} placeholder="Actor, action, resource" />
        </AdminFilterField>
      </AdminFilters>
      {loading ? <PageLoader label="Loading audit log" /> : null}
      {!loading && rows.length === 0 ? <EmptyState message="No audit entries yet." /> : null}
      <div className="space-y-3">
        {rows.map((row) => (
          <article key={row.id} className="border border-line bg-paper p-4">
            <p className="text-sm font-medium text-ink">{row.action} · {row.resource}</p>
            <p className="mt-1 text-sm text-muted">{row.summary || "—"}</p>
            <p className="mt-2 text-xs text-brass">{row.actorEmail || "System"} · {new Date(row.createdAt).toLocaleString("en-PK")}</p>
          </article>
        ))}
      </div>
      {meta ? <Pagination meta={meta} onPageChange={setPage} /> : null}
    </div>
  );
}
