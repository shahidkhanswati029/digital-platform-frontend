"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { memberApi } from "@/modules/member/api";
import { enableWebPush } from "@/shared/firebase/messaging";
import { LoadingButton, OverlayLoader, PageLoader, useToast } from "@/shared/feedback";
import { Pagination, type PaginationMeta } from "@/shared/ui/Pagination";

type NotificationRow = {
  id: string;
  type: string;
  title: string;
  body: string;
  link: string;
  readAt: string | null;
  createdAt: string;
};

function formatWhen(iso: string) {
  return new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Karachi",
  }).format(new Date(iso));
}

export default function MemberNotificationsPage() {
  const toast = useToast();
  const [rows, setRows] = useState<NotificationRow[]>([]);
  const [meta, setMeta] = useState<(PaginationMeta & { unread?: number }) | undefined>();
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await memberApi.notifications({ page, limit: 20 });
      setRows(result.data);
      setMeta(result.meta as PaginationMeta & { unread?: number });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load notifications");
    } finally {
      setLoading(false);
    }
  }, [page, toast]);

  useEffect(() => {
    load();
  }, [load]);

  async function markOne(id: string) {
    setBusy(true);
    try {
      await memberApi.markNotificationRead(id);
      setRows((prev) =>
        prev.map((row) => (row.id === id ? { ...row, readAt: new Date().toISOString() } : row))
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not mark as read");
    } finally {
      setBusy(false);
    }
  }

  async function markAll() {
    setBusy(true);
    try {
      await memberApi.markAllNotificationsRead();
      toast.success("All notifications marked read");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update notifications");
    } finally {
      setBusy(false);
    }
  }

  async function enablePush() {
    setPushBusy(true);
    try {
      const result = await enableWebPush();
      if (result.status === "unsupported") {
        toast.error(result.message || "Push is not available in this browser");
        return;
      }
      if (result.status === "unconfigured") {
        toast.error(
          "Add NEXT_PUBLIC_FIREBASE_* keys to the client .env to enable browser push",
          "Firebase not configured"
        );
        return;
      }
      if (result.status === "denied") {
        toast.error("Notification permission was blocked in the browser");
        return;
      }
      if (result.token) {
        await memberApi.registerDeviceToken(result.token, "web");
        toast.success("This browser will receive Firebase push alerts", "Push enabled");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not enable push");
    } finally {
      setPushBusy(false);
    }
  }

  if (loading && rows.length === 0) return <PageLoader label="Loading notifications" />;

  return (
    <div>
      <OverlayLoader open={busy || pushBusy} label={pushBusy ? "Enabling push…" : "Updating…"} />

      <div className="mb-8">
        <p className="text-[11px] tracking-[0.22em] text-brass">Alerts</p>
        <h1 className="mt-2 font-display text-4xl text-ink md:text-5xl">Notifications</h1>
        <p className="mt-3 max-w-2xl text-sm text-muted md:text-base">
          In-system notices from the association. Enable Firebase push on this device to get
          browser alerts when new events are published.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-3">
        <LoadingButton type="button" loading={pushBusy} onClick={enablePush} variant="primary">
          Enable Firebase push
        </LoadingButton>
        <LoadingButton
          type="button"
          loading={busy}
          onClick={markAll}
          variant="ghost"
          disabled={!meta?.unread}
        >
          Mark all read{meta?.unread ? ` (${meta.unread})` : ""}
        </LoadingButton>
      </div>

      {rows.length === 0 ? (
        <p className="border border-line bg-paper p-8 text-sm text-muted">
          No notifications yet. When admin publishes an event, it will appear here.
        </p>
      ) : (
        <div className="space-y-3">
          {rows.map((row, i) => {
            const unread = !row.readAt;
            return (
              <motion.article
                key={row.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 * i }}
                className={`border border-line p-5 md:p-6 ${
                  unread ? "bg-brass/5" : "bg-paper"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] tracking-[0.18em] text-brass">{row.type}</p>
                    <h2 className="mt-1 font-display text-2xl text-ink">{row.title}</h2>
                    <p className="mt-2 text-sm text-muted">{row.body}</p>
                    <p className="mt-3 text-xs text-muted">{formatWhen(row.createdAt)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {row.link ? (
                      <Link
                        href={row.link}
                        className="rounded-[2px] border border-line px-3 py-2 text-xs tracking-wide text-ink hover:border-brass"
                      >
                        Open
                      </Link>
                    ) : null}
                    {unread ? (
                      <button
                        type="button"
                        onClick={() => markOne(row.id)}
                        className="rounded-[2px] border border-ink bg-ink px-3 py-2 text-xs tracking-wide text-paper"
                      >
                        Mark read
                      </button>
                    ) : (
                      <span className="self-center text-xs text-muted">Read</span>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
          {meta ? <Pagination meta={meta} onPageChange={setPage} /> : null}
        </div>
      )}
    </div>
  );
}
