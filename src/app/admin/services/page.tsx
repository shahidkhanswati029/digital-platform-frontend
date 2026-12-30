"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { adminApi } from "@/modules/admin/api";
import { AdminPageIntro, EmptyState, StatusPill } from "@/modules/admin/ui";
import { AdminFilterField, AdminFilters, adminFilterControlClass } from "@/modules/admin/AdminFilters";
import { PageLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";
import { Pagination, type PaginationMeta } from "@/shared/ui/Pagination";

type ServiceRow = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  audience: string;
  published: boolean;
  sortOrder: number;
};

export default function AdminServicesPage() {
  const toast = useToast();
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [audience, setAudience] = useState("");
  const [published, setPublished] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await adminApi.services({
        page,
        limit: 10,
        q: q.trim() || undefined,
        audience: audience || undefined,
        published: published || undefined,
      });
      setServices(result.data as ServiceRow[]);
      setMeta(result.meta);
    } catch (err) {
      toast.error(userFacingError(err, "Failed to load services"));
    } finally {
      setLoading(false);
    }
  }, [page, q, audience, published, toast]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <AdminPageIntro
        eyebrow="Catalog"
        title="Services & offerings"
        subtitle="Public and member-facing association services shown on the website."
      />

      <AdminFilters>
        <AdminFilterField label="Search">
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Title, summary, slug"
            className={adminFilterControlClass}
          />
        </AdminFilterField>
        <AdminFilterField label="Audience">
          <select
            value={audience}
            onChange={(e) => {
              setAudience(e.target.value);
              setPage(1);
            }}
            className={adminFilterControlClass}
          >
            <option value="">All audiences</option>
            <option value="PUBLIC">Public</option>
            <option value="MEMBERS">Members</option>
          </select>
        </AdminFilterField>
        <AdminFilterField label="Publish state">
          <select
            value={published}
            onChange={(e) => {
              setPublished(e.target.value);
              setPage(1);
            }}
            className={adminFilterControlClass}
          >
            <option value="">All states</option>
            <option value="true">Published</option>
            <option value="false">Draft</option>
          </select>
        </AdminFilterField>
      </AdminFilters>

      {loading ? (
        <PageLoader label="Loading services" />
      ) : services.length === 0 ? (
        <EmptyState
          message={
            q || audience || published
              ? "No services match these filters."
              : "No services published."
          }
        />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {services.map((service, i) => (
              <motion.article
                key={service.id}
                initial={{ opacity: 0, scale: 0.98, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ delay: 0.05 * i, duration: 0.45 }}
                whileHover={{ y: -4 }}
                className="border border-line bg-paper p-6"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill status={service.audience} />
                  <StatusPill status={service.published ? "ACTIVE" : "DRAFT"} />
                </div>
                <h2 className="mt-4 font-display text-3xl text-ink">{service.title}</h2>
                <p className="mt-3 text-sm text-muted">{service.summary}</p>
                <p className="mt-4 text-xs tracking-wide text-brass">/{service.slug}</p>
              </motion.article>
            ))}
          </div>
          {meta ? <Pagination meta={meta} onPageChange={setPage} /> : null}
        </>
      )}
    </div>
  );
}
