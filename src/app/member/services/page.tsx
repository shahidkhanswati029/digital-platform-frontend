"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { memberApi } from "@/modules/member/api";
import { AdminPageIntro, EmptyState } from "@/modules/admin/ui";
import { Modal, PageLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";
import { Pagination, type PaginationMeta } from "@/shared/ui/Pagination";

type ServiceRow = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
};

export default function MemberServicesPage() {
  const toast = useToast();
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ServiceRow | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await memberApi.services({ page, limit: 9 });
      setServices(result.data);
      setMeta(result.meta);
    } catch (err) {
      toast.error(userFacingError(err, "Failed to load services"));
    } finally {
      setLoading(false);
    }
  }, [page, toast]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <PageLoader label="Loading services" />;

  return (
    <div>
      <AdminPageIntro
        eyebrow="Catalog"
        title="Member services"
        subtitle="Offerings available through the association portal."
      />

      {services.length === 0 ? (
        <EmptyState message="No services published." />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {services.map((service, i) => (
              <motion.button
                key={service.id}
                type="button"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 * i }}
                whileHover={{ y: -3 }}
                onClick={() => setSelected(service)}
                className="border border-line bg-paper p-6 text-left transition hover:border-brass/40"
              >
                <h2 className="font-display text-2xl text-ink">{service.title}</h2>
                <p className="mt-3 text-sm text-muted">{service.summary}</p>
                <p className="mt-5 text-sm text-brass">Open detail →</p>
              </motion.button>
            ))}
          </div>
          {meta ? <Pagination meta={meta} onPageChange={setPage} /> : null}
        </>
      )}

      <Modal
        open={Boolean(selected)}
        title={selected?.title || "Service"}
        description={selected?.summary}
        confirmLabel="Close"
        showCancel={false}
        onConfirm={() => setSelected(null)}
        onClose={() => setSelected(null)}
      >
        <p className="leading-relaxed text-muted">{selected?.body}</p>
      </Modal>
    </div>
  );
}
