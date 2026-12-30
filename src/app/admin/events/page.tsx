"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { adminApi } from "@/modules/admin/api";
import { AdminPageIntro, EmptyState, StatusPill } from "@/modules/admin/ui";
import { AdminFilterField, AdminFilters, adminFilterControlClass } from "@/modules/admin/AdminFilters";
import { LoadingButton, OverlayLoader, PageLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";
import { Pagination, type PaginationMeta } from "@/shared/ui/Pagination";
import { ResourceDesk } from "@/modules/admin/ResourceDesk";
import { RESOURCE_CONFIGS } from "@/modules/admin/resources";

type EventRow = {
  id: string;
  title: string;
  description: string;
  location: string;
  mode: string;
  status: string;
  startsAt: string;
};

type CreateForm = {
  title: string;
  description: string;
  location: string;
  mode: "PHYSICAL" | "ONLINE" | "HYBRID";
  startsAt: string;
  endsAt: string;
  notifyEmail: boolean;
  notifyMembers: boolean;
};

const emptyForm = (): CreateForm => ({
  title: "",
  description: "",
  location: "",
  mode: "HYBRID",
  startsAt: "",
  endsAt: "",
  notifyEmail: true,
  notifyMembers: true,
});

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

function toIsoOrUndefined(local: string) {
  if (!local) return undefined;
  const d = new Date(local);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString();
}

export default function AdminEventsPage() {
  const toast = useToast();
  const [events, setEvents] = useState<EventRow[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | undefined>();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [mode, setMode] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<CreateForm>(emptyForm);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await adminApi.events({
        page,
        limit: 10,
        q: q.trim() || undefined,
        status: status || undefined,
        mode: mode || undefined,
      });
      setEvents(result.data as EventRow[]);
      setMeta(result.meta);
    } catch (err) {
      toast.error(userFacingError(err, "Failed to load events"));
    } finally {
      setLoading(false);
    }
  }, [page, q, status, mode, toast]);

  useEffect(() => {
    load();
  }, [load]);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    const startsAt = toIsoOrUndefined(form.startsAt);
    if (!startsAt) {
      toast.error("Start date/time is required");
      return;
    }
    setSaving(true);
    try {
      const result = await adminApi.createEvent({
        title: form.title,
        description: form.description,
        location: form.location,
        mode: form.mode,
        startsAt,
        endsAt: toIsoOrUndefined(form.endsAt),
        notifyEmail: form.notifyEmail,
        notifyMembers: form.notifyMembers,
        status: "SCHEDULED",
      });
      const n = result.notifications;
      if (n) {
        toast.success(
          `Notified ${n.members} members · email ${n.email} · push ${n.push}`,
          "Event published"
        );
        if (form.notifyEmail && n.members > 0 && n.email === 0) {
          toast.error("The event was saved, but member emails could not be sent.", "Email not sent");
        }
      } else {
        toast.success("Event saved without member fan-out", "Event created");
      }
      setForm(emptyForm());
      setShowForm(false);
      setPage(1);
      await load();
    } catch (err) {
      toast.error(userFacingError(err, "Could not create event"));
    } finally {
      setSaving(false);
    }
  }

  if (loading && events.length === 0 && !q && !status && !mode) {
    return <PageLoader label="Loading events" />;
  }

  return (
    <div>
      <OverlayLoader open={saving} label="Publishing event & notifying members…" />
      <AdminPageIntro
        eyebrow="Calendar"
        title="Events & briefings"
        subtitle="Create association events. Members get an in-app notice, Firebase push (when configured), and a branded email."
      />

      <AdminFilters>
        <AdminFilterField label="Search">
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Title, location, description"
            className={adminFilterControlClass}
          />
        </AdminFilterField>
        <AdminFilterField label="Status">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className={adminFilterControlClass}
          >
            <option value="">All statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </AdminFilterField>
        <AdminFilterField label="Mode">
          <select
            value={mode}
            onChange={(e) => {
              setMode(e.target.value);
              setPage(1);
            }}
            className={adminFilterControlClass}
          >
            <option value="">All modes</option>
            <option value="PHYSICAL">Physical</option>
            <option value="ONLINE">Online</option>
            <option value="HYBRID">Hybrid</option>
          </select>
        </AdminFilterField>
      </AdminFilters>

      <div className="mb-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="rounded-[2px] border border-ink bg-ink px-4 py-2.5 text-xs tracking-wide text-paper transition hover:bg-leather"
        >
          {showForm ? "Close form" : "Create event"}
        </button>
      </div>

      {showForm ? (
        <motion.form
          onSubmit={onCreate}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 max-w-3xl space-y-5 border border-line bg-paper p-6 md:p-8"
        >
          <label className="block text-sm text-muted">
            Title
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="mt-2 w-full border border-line px-4 py-3 outline-none focus:border-brass"
              placeholder="South cluster briefing"
            />
          </label>
          <label className="block text-sm text-muted">
            Description
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-2 w-full border border-line px-4 py-3 outline-none focus:border-brass"
              placeholder="What members should know before attending…"
            />
          </label>
          <div className="grid gap-5 md:grid-cols-2">
            <label className="block text-sm text-muted">
              Location
              <input
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="mt-2 w-full border border-line px-4 py-3 outline-none focus:border-brass"
                placeholder="Karachi / Zoom"
              />
            </label>
            <label className="block text-sm text-muted">
              Mode
              <select
                value={form.mode}
                onChange={(e) =>
                  setForm({ ...form, mode: e.target.value as CreateForm["mode"] })
                }
                className="mt-2 w-full border border-line bg-paper px-4 py-3 outline-none focus:border-brass"
              >
                <option value="HYBRID">Hybrid</option>
                <option value="PHYSICAL">Physical</option>
                <option value="ONLINE">Online</option>
              </select>
            </label>
            <label className="block text-sm text-muted">
              Starts at
              <input
                required
                type="datetime-local"
                value={form.startsAt}
                onChange={(e) => setForm({ ...form, startsAt: e.target.value })}
                className="mt-2 w-full border border-line px-4 py-3 outline-none focus:border-brass"
              />
            </label>
            <label className="block text-sm text-muted">
              Ends at (optional)
              <input
                type="datetime-local"
                value={form.endsAt}
                onChange={(e) => setForm({ ...form, endsAt: e.target.value })}
                className="mt-2 w-full border border-line px-4 py-3 outline-none focus:border-brass"
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-6 text-sm text-muted">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.notifyMembers}
                onChange={(e) => setForm({ ...form, notifyMembers: e.target.checked })}
              />
              Notify all members (in-app + Firebase)
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.notifyEmail}
                onChange={(e) => setForm({ ...form, notifyEmail: e.target.checked })}
              />
              Send email template
            </label>
          </div>
          <LoadingButton type="submit" loading={saving} className="min-w-[160px]">
            Publish & notify
          </LoadingButton>
        </motion.form>
      ) : null}

      {loading ? (
        <PageLoader label="Loading events" />
      ) : events.length === 0 ? (
        <EmptyState
          message={
            q || status || mode
              ? "No events match these filters."
              : "No events yet — create the first association date."
          }
        />
      ) : (
        <div className="space-y-3">
          {events.map((event, i) => (
            <motion.article
              key={event.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i }}
              whileHover={{ y: -3, x: 2 }}
              className="border border-line bg-paper p-5 md:p-6"
            >
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-2xl text-ink md:text-3xl">{event.title}</h2>
                <StatusPill status={event.status} />
                <StatusPill status={event.mode} />
              </div>
              <p className="mt-2 text-sm text-muted">
                {formatWhen(event.startsAt)} · {event.location}
              </p>
              <p className="mt-3 max-w-3xl text-sm text-muted">{event.description}</p>
            </motion.article>
          ))}
          {meta ? <Pagination meta={meta} onPageChange={setPage} /> : null}
        </div>
      )}

      <div className="mt-12">
        <ResourceDesk config={RESOURCE_CONFIGS.events} />
      </div>
    </div>
  );
}
