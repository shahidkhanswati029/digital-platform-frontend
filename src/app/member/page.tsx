"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { memberApi, type MemberOverview } from "@/modules/member/api";
import { AdminPageIntro, EmptyState, Panel, StatCard, StatusPill } from "@/modules/admin/ui";
import { ChartCard, DonutChart, ProgressBars } from "@/shared/charts";
import { PageLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";
import { applicationRegionLabel } from "@/shared/regions";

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

export default function MemberOverviewPage() {
  const toast = useToast();
  const [data, setData] = useState<MemberOverview | null>(null);
  const [charts, setCharts] = useState<Awaited<ReturnType<typeof memberApi.analytics>> | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [overview, analytics] = await Promise.all([
          memberApi.overview(),
          memberApi.analytics(),
        ]);
        if (!alive) return;
        setData(overview);
        setCharts(analytics);
      } catch (err) {
        toast.error(userFacingError(err, "Could not load portal"));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [toast]);

  if (loading) return <PageLoader label="Loading overview" />;
  if (!data) return <EmptyState message="Portal overview unavailable." />;

  return (
    <div>
      <AdminPageIntro
        eyebrow={`${data.shortName} · Member`}
        title={`Welcome, ${data.user.fullName.split(" ")[0]}`}
        subtitle="Your personal membership portal — track your application, events, and services. Admin tools are not available here."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="APPLICATION"
          value={
            data.stats.applicationStatus === "NONE"
              ? "—"
              : data.stats.applicationStatus === "UNDER_REVIEW"
                ? "Review"
                : data.stats.applicationStatus === "SUBMITTED"
                  ? "New"
                  : data.stats.applicationStatus === "APPROVED"
                    ? "Active"
                    : data.stats.applicationStatus.replaceAll("_", " ")
          }
          hint={data.application?.companyName || "No application on file"}
          index={0}
        />
        <StatCard
          label="UPCOMING EVENTS"
          value={data.stats.eventsUpcoming}
          hint="On the association calendar"
          index={1}
        />
        <StatCard
          label="SERVICES"
          value={data.stats.servicesAvailable}
          hint="Published offerings"
          index={2}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel
          title="Membership status"
          delay={0.12}
          action={
            <Link href="/member/application" className="text-sm text-brass hover:underline">
              Details →
            </Link>
          }
        >
          {data.application ? (
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <p className="font-display text-2xl text-ink">{data.application.companyName}</p>
                <StatusPill status={data.application.status} />
              </div>
              <p className="mt-2 text-sm text-muted">
                {applicationRegionLabel(data.application.regionCode)} · Applied{" "}
                {formatWhen(data.application.createdAt)}
              </p>
            </div>
          ) : (
            <EmptyState message="No membership application linked to this account yet." />
          )}
        </Panel>

        <Panel
          title="Next events"
          delay={0.18}
          action={
            <Link href="/member/events" className="text-sm text-brass hover:underline">
              All events →
            </Link>
          }
        >
          {data.upcomingEvents.length === 0 ? (
            <EmptyState message="No upcoming events." />
          ) : (
            <ul className="space-y-3">
              {data.upcomingEvents.map((event, i) => (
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

      <Panel
        title="Services for members"
        delay={0.24}
        action={
          <Link href="/member/services" className="text-sm text-brass hover:underline">
            Browse →
          </Link>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {data.services.map((service, i) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.04 * i }}
              whileHover={{ y: -2 }}
              className="border border-line bg-mist/40 p-4"
            >
              <p className="text-sm font-semibold text-ink">{service.title}</p>
              <p className="mt-2 text-xs text-muted">{service.summary}</p>
            </motion.div>
          ))}
        </div>
      </Panel>

      {charts ? (
        <div className="mt-6 grid gap-5 xl:grid-cols-2">
          <ChartCard title="Your application progress" delay={0.28}>
            <ProgressBars data={charts.applicationProgress} />
          </ChartCard>
          <ChartCard title="Upcoming events by mode" delay={0.32}>
            <DonutChart data={charts.eventsByMode} />
          </ChartCard>
        </div>
      ) : null}

      <p className="mt-6 text-sm text-muted">
        <Link href="/member/analytics" className="text-brass hover:underline">
          Open full member insights →
        </Link>
      </p>
    </div>
  );
}
