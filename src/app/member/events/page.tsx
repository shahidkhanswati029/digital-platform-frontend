"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { memberApi } from "@/modules/member/api";
import { AdminPageIntro, EmptyState, StatusPill } from "@/modules/admin/ui";
import { PageLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";
import { Pagination, type PaginationMeta } from "@/shared/ui/Pagination";

type EventRow = {
  id: string;
  title: string;
  description: string;
  location: string;
  mode: string;
  startsAt: string;
};

function formatWhen(iso: string) {
  return new Intl.DateTimeFormat("en-PK", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Karachi",
  }).format(new Date(iso));
}

export default function MemberEventsPage() {
  const toast = useToast();
  const [events, setEvents] = useState<EventRow[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await memberApi.events({ page, limit: 8 });
      setEvents(result.data);
      setMeta(result.meta);
    } catch (err) {
      toast.error(userFacingError(err, "Failed to load events"));
    } finally {
      setLoading(false);
    }
  }, [page, toast]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <PageLoader label="Loading events" />;

  return (
    <div>
      <AdminPageIntro
        eyebrow="Calendar"
        title="Member events"
        subtitle="Upcoming meetings, briefings, and association dates."
      />

      {events.length === 0 ? (
        <EmptyState message="No upcoming events." />
      ) : (
        <div className="space-y-3">
          {events.map((event, i) => (
            <motion.article
              key={event.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.04 * i }}
              whileHover={{ y: -2 }}
              className="border border-line bg-paper p-5"
            >
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-2xl text-ink">{event.title}</h2>
                <StatusPill status={event.mode} />
              </div>
              <p className="mt-2 text-sm text-muted">
                {formatWhen(event.startsAt)} · {event.location}
              </p>
              <p className="mt-3 text-sm text-muted">{event.description}</p>
            </motion.article>
          ))}
          {meta ? <Pagination meta={meta} onPageChange={setPage} /> : null}
        </div>
      )}
    </div>
  );
}
