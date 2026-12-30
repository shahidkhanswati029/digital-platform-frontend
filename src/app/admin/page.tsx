"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { adminApi, type AdminOverview } from "@/modules/admin/api";
import { AdminPageIntro, EmptyState, Panel, StatCard, StatusPill } from "@/modules/admin/ui";
import { AdminFilterField, AdminFilters, adminFilterControlClass } from "@/modules/admin/AdminFilters";
import { AreaChartCard, ChartCard, DonutChart } from "@/shared/charts";
import { PageLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";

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

export default function AdminOverviewPage() {
  const toast = useToast();
  const [data, setData] = useState<AdminOverview | null>(null);
  const [charts, setCharts] = useState<Awaited<ReturnType<typeof adminApi.analytics>> | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [region, setRegion] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [overview, analytics] = await Promise.all([
          adminApi.overview(),
          adminApi.analytics({
            status: status || undefined,
            region: region || undefined,
          }),
        ]);
        if (!alive) return;
        setData(overview);
        setCharts(analytics);
      } catch (err) {
        toast.error(userFacingError(err, "Could not load overview"));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [toast, status, region]);

  const recentApplications = useMemo(() => {
    if (!data) return [];
    const query = q.trim().toLowerCase();
    return data.recentApplications.filter((app) => {
      if (status && app.status !== status) return false;
      if (region && app.regionCode !== region) return false;
      if (!query) return true;
      return [app.companyName, app.fullName, app.email, app.regionCode, app.status]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
  }, [data, q, status, region]);

  const upcomingEvents = useMemo(() => {
    if (!data) return [];
    const query = q.trim().toLowerCase();
    return data.upcomingEvents.filter((event) => {
      if (!query) return true;
      return [event.title, event.location, event.status].join(" ").toLowerCase().includes(query);
    });
  }, [data, q]);

  if (loading) return <PageLoader label="Loading overview" />;
  if (!data) return <EmptyState message="Overview unavailable." />;

  const cards = [
    {
      label: "NEW APPLICATIONS",
      value: data.stats.applicationsSubmitted,
      hint: `${data.stats.applicationsTotal} total intake`,
    },
    {
      label: "UNDER REVIEW",
      value: data.stats.applicationsUnderReview,
      hint: "Awaiting secretariat action",
    },
    {
      label: "EXECUTIVE SEATS",
      value: data.stats.seatsActive,
      hint: "Active leadership seats",
    },
    {
      label: "SCHEDULED EVENTS",
      value: data.stats.eventsScheduled,
      hint: `${data.stats.servicesPublished} published services`,
    },
  ];

  return (
    <div>
      <AdminPageIntro
        eyebrow={`${data.shortName} · Admin`}
        title="Operations dashboard"
        subtitle="Manage applications, leadership, events, services, and public site settings. This console is for admin and secretariat only."
      />

      <AdminFilters>
        <AdminFilterField label="Search">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Application, event, location"
            className={adminFilterControlClass}
          />
        </AdminFilterField>
        <AdminFilterField label="Application status">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={adminFilterControlClass}
          >
            <option value="">All statuses</option>
            <option value="SUBMITTED">Submitted</option>
            <option value="UNDER_REVIEW">Under review</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </AdminFilterField>
        <AdminFilterField label="Region">
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className={adminFilterControlClass}
          >
            <option value="">All regions</option>
            <option value="NORTH_CENTRAL">North — Sialkot</option>
            <option value="SOUTH">South & Central — Karachi</option>
          </select>
        </AdminFilterField>
      </AdminFilters>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card, i) => (
          <StatCard key={card.label} {...card} index={i} />
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel
          title="Recent applications"
          delay={0.15}
          action={
            <Link href="/admin/membership/applications" className="text-sm text-brass hover:underline">
              Open queue →
            </Link>
          }
        >
          {recentApplications.length === 0 ? (
            <EmptyState
              message={q || status || region ? "No applications match these filters." : "No applications yet."}
            />
          ) : (
            <ul className="space-y-3">
              {recentApplications.map((app, i) => (
                <motion.li
                  key={app.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i }}
                  className="flex items-start justify-between gap-3 border-b border-line pb-3 last:border-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium text-ink">{app.companyName}</p>
                    <p className="text-xs text-muted">
                      {app.fullName} · {formatWhen(app.createdAt)}
                    </p>
                  </div>
                  <StatusPill status={app.status} />
                </motion.li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Upcoming events"
          delay={0.22}
          action={
            <Link href="/admin/events" className="text-sm text-brass hover:underline">
              Manage events →
            </Link>
          }
        >
          {upcomingEvents.length === 0 ? (
            <EmptyState
              message={q ? "No upcoming events match this search." : "No upcoming events scheduled."}
            />
          ) : (
            <ul className="space-y-3">
              {upcomingEvents.map((event, i) => (
                <motion.li
                  key={event.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i }}
                  className="border-l-2 border-brass pl-4"
                >
                  <p className="text-sm font-medium text-ink">{event.title}</p>
                  <p className="text-xs text-muted">
                    {formatWhen(event.startsAt)} · {event.location}
                  </p>
                </motion.li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      {charts ? (
        <div className="mt-6 grid gap-5 xl:grid-cols-2">
          <ChartCard
            title="Applications by status"
            subtitle="Quick pipeline snapshot"
            delay={0.28}
          >
            <DonutChart data={charts.applicationsByStatus} />
          </ChartCard>
          <ChartCard title="Intake trend" subtitle="Last 6 months" delay={0.32}>
            <AreaChartCard data={charts.applicationsByMonth} />
          </ChartCard>
        </div>
      ) : null}

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="mt-6 grid gap-3 md:grid-cols-4"
      >
        {[
          { href: "/admin/analytics", label: "Full analytics" },
          { href: "/admin/membership/applications", label: "Review applications" },
          { href: "/admin/leadership", label: "Inspect leadership" },
          { href: "/admin/settings/site", label: "Edit site settings" },
        ].map((item, i) => (
          <motion.div key={item.href} whileHover={{ y: -3 }} transition={{ delay: 0.02 * i }}>
            <Link
              href={item.href}
              className="block border border-line bg-mist/70 px-5 py-4 text-sm font-medium text-ink transition hover:border-brass/40"
            >
              {item.label} →
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
