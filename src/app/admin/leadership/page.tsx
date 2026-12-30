"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { adminApi } from "@/modules/admin/api";
import { AdminPageIntro, EmptyState, Panel, StatusPill } from "@/modules/admin/ui";
import { AdminFilterField, AdminFilters, adminFilterControlClass } from "@/modules/admin/AdminFilters";
import { PageLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";
import { Pagination, type PaginationMeta } from "@/shared/ui/Pagination";

type Seat = {
  id: string;
  seatNumber: number;
  title: string;
  name: string;
  category: string;
  bio?: string;
  region?: { name?: string } | null;
};

type Staff = {
  id: string;
  name: string;
  designation: string;
  bio?: string;
  email?: string;
};

export default function AdminLeadershipPage() {
  const toast = useToast();
  const [seats, setSeats] = useState<Seat[]>([]);
  const [secretariat, setSecretariat] = useState<Staff[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await adminApi.leadership({
        page,
        limit: 12,
        q: q.trim() || undefined,
        category: category || undefined,
      });
      setSeats(result.data.seats as Seat[]);
      setSecretariat(result.data.secretariat as Staff[]);
      setMeta(result.meta);
    } catch (err) {
      toast.error(userFacingError(err, "Failed to load leadership"));
    } finally {
      setLoading(false);
    }
  }, [page, q, category, toast]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <AdminPageIntro
        eyebrow="Governance"
        title="Leadership directory"
        subtitle="22-seat executive body and public secretariat profiles from PostgreSQL."
      />

      <AdminFilters>
        <AdminFilterField label="Search">
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Name, title, designation"
            className={adminFilterControlClass}
          />
        </AdminFilterField>
        <AdminFilterField label="Seat category">
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className={adminFilterControlClass}
          >
            <option value="">All categories</option>
            <option value="OFFICE_BEARER">Office bearer</option>
            <option value="EXECUTIVE_MEMBER">Executive member</option>
          </select>
        </AdminFilterField>
      </AdminFilters>

      {loading ? <PageLoader label="Loading leadership" /> : null}

      <div className={`grid gap-6 xl:grid-cols-[1.2fr_0.8fr] ${loading ? "hidden" : ""}`}>
        <Panel title={`Executive seats${meta ? ` (${meta.total})` : ""}`}>
          {seats.length === 0 ? (
            <EmptyState message={q || category ? "No seats match these filters." : "No seats found."} />
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                {seats.map((seat, i) => (
                  <motion.div
                    key={seat.id}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i, 12) * 0.03 }}
                    whileHover={{ y: -3 }}
                    className="border border-line bg-mist/50 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs tracking-[0.16em] text-brass">SEAT {seat.seatNumber}</p>
                      <StatusPill status={seat.category} />
                    </div>
                    <p className="mt-2 text-sm font-semibold text-ink">{seat.name}</p>
                    <p className="text-xs text-muted">{seat.title}</p>
                    {seat.region?.name ? (
                      <p className="mt-2 text-[11px] text-muted">{seat.region.name}</p>
                    ) : null}
                  </motion.div>
                ))}
              </div>
              {meta ? <Pagination meta={meta} onPageChange={setPage} /> : null}
            </>
          )}
        </Panel>

        <Panel title="Secretariat" delay={0.12}>
          {secretariat.length === 0 ? (
            <EmptyState message={q ? "No secretariat profiles match this search." : "No secretariat profiles."} />
          ) : (
            <ul className="space-y-4">
              {secretariat.map((person, i) => (
                <motion.li
                  key={person.id}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i }}
                  className="border-b border-line pb-4 last:border-0 last:pb-0"
                >
                  <p className="text-sm font-semibold text-ink">{person.name}</p>
                  <p className="text-xs text-brass">{person.designation}</p>
                  {person.bio ? <p className="mt-2 text-xs text-muted">{person.bio}</p> : null}
                </motion.li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
