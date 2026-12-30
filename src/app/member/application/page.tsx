"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { memberApi } from "@/modules/member/api";
import { AdminPageIntro, EmptyState, StatusPill } from "@/modules/admin/ui";
import { PageLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";
import { applicationRegionLabel } from "@/shared/regions";

type AppRow = {
  id: string;
  fullName: string;
  email: string;
  companyName: string;
  phone: string;
  regionCode: string;
  yearsInBusiness: number;
  address: string;
  status: string;
  notes?: string;
  createdAt: string;
};

function formatWhen(iso: string) {
  return new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Karachi",
  }).format(new Date(iso));
}

export default function MemberApplicationPage() {
  const toast = useToast();
  const [latest, setLatest] = useState<AppRow | null>(null);
  const [history, setHistory] = useState<AppRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await memberApi.application();
        if (!alive) return;
        setLatest((data.latest as AppRow) || null);
        setHistory((data.history as AppRow[]) || []);
      } catch (err) {
        toast.error(userFacingError(err, "Failed to load application"));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [toast]);

  if (loading) return <PageLoader label="Loading application" />;

  return (
    <div>
      <AdminPageIntro
        eyebrow="Membership"
        title="My application"
        subtitle="Track the status of your association membership intake."
      />

      {!latest ? (
        <EmptyState message="No application is linked to this account email yet." />
      ) : (
        <motion.article
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="border border-line bg-paper p-6 md:p-8"
        >
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-display text-3xl text-ink">{latest.companyName}</h2>
            <StatusPill status={latest.status} />
          </div>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <dt className="text-[11px] tracking-[0.16em] text-muted">APPLICANT</dt>
              <dd className="mt-1 text-sm text-ink">{latest.fullName}</dd>
            </div>
            <div>
              <dt className="text-[11px] tracking-[0.16em] text-muted">EMAIL</dt>
              <dd className="mt-1 text-sm text-ink">{latest.email}</dd>
            </div>
            <div>
              <dt className="text-[11px] tracking-[0.16em] text-muted">PHONE</dt>
              <dd className="mt-1 text-sm text-ink">{latest.phone}</dd>
            </div>
            <div>
              <dt className="text-[11px] tracking-[0.16em] text-muted">REGION</dt>
              <dd className="mt-1 text-sm text-ink">
                {applicationRegionLabel(latest.regionCode)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] tracking-[0.16em] text-muted">YEARS IN BUSINESS</dt>
              <dd className="mt-1 text-sm text-ink">{latest.yearsInBusiness}</dd>
            </div>
            <div>
              <dt className="text-[11px] tracking-[0.16em] text-muted">SUBMITTED</dt>
              <dd className="mt-1 text-sm text-ink">{formatWhen(latest.createdAt)}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-[11px] tracking-[0.16em] text-muted">ADDRESS</dt>
              <dd className="mt-1 text-sm text-ink">{latest.address}</dd>
            </div>
          </dl>
        </motion.article>
      )}

      {history.length > 1 ? (
        <div className="mt-8">
          <h3 className="font-display text-2xl text-ink">History</h3>
          <ul className="mt-4 space-y-3">
            {history.slice(1).map((row, i) => (
              <motion.li
                key={row.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 * i }}
                className="flex items-center justify-between gap-3 border border-line bg-paper px-4 py-3"
              >
                <div>
                  <p className="text-sm font-medium text-ink">{row.companyName}</p>
                  <p className="text-xs text-muted">{formatWhen(row.createdAt)}</p>
                </div>
                <StatusPill status={row.status} />
              </motion.li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
