"use client";

import { useEffect, useState } from "react";
import { memberApi } from "@/modules/member/api";
import { AdminPageIntro, EmptyState, StatCard } from "@/modules/admin/ui";
import {
  AreaChartCard,
  BarChartCard,
  ChartCard,
  DonutChart,
  ProgressBars,
  CHART_COLORS,
} from "@/shared/charts";
import { PageLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";

type Analytics = Awaited<ReturnType<typeof memberApi.analytics>>;

export default function MemberAnalyticsPage() {
  const toast = useToast();
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const analytics = await memberApi.analytics();
        if (alive) setData(analytics);
      } catch (err) {
        toast.error(userFacingError(err, "Failed to load insights"));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [toast]);

  if (loading) return <PageLoader label="Loading insights" />;
  if (!data) return <EmptyState message="Insights unavailable." />;

  const timelineSeries = data.timeline.map((row, i) => ({
    label: row.date.slice(5),
    count: i + 1,
  }));

  return (
    <div>
      <AdminPageIntro
        eyebrow="Member · Insights"
        title="Your membership charts"
        subtitle="Visual progress of your application, upcoming events, and services available to you."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="APPLICATIONS" value={data.summary.applicationsCount} index={0} />
        <StatCard
          label="STATUS"
          value={
            data.summary.latestStatus === "NONE"
              ? "—"
              : data.summary.latestStatus.replaceAll("_", " ")
          }
          index={1}
        />
        <StatCard label="EVENTS AHEAD" value={data.summary.eventsUpcoming} index={2} />
        <StatCard label="SERVICES" value={data.summary.servicesAvailable} index={3} />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <ChartCard title="Application progress" subtitle="Your current stage" delay={0.05}>
          <ProgressBars data={data.applicationProgress} />
        </ChartCard>
        <ChartCard title="Your applications by status" delay={0.1}>
          <DonutChart data={data.applicationStatus} />
        </ChartCard>
        <ChartCard title="Upcoming events by mode" delay={0.15}>
          <DonutChart data={data.eventsByMode} />
        </ChartCard>
        <ChartCard title="Events by location" delay={0.2}>
          <BarChartCard data={data.eventsByLocation} color={CHART_COLORS[2]} />
        </ChartCard>
        <ChartCard title="Services by audience" delay={0.25}>
          <BarChartCard data={data.servicesByAudience} color={CHART_COLORS[0]} horizontal />
        </ChartCard>
        <ChartCard title="Your application timeline" subtitle="Cumulative submissions" delay={0.3}>
          <AreaChartCard
            data={
              timelineSeries.length
                ? timelineSeries
                : [{ label: "—", count: 0 }]
            }
          />
        </ChartCard>
      </div>

      <p className="mt-8 text-xs text-muted">
        Account age · {data.summary.accountAgeDays} day
        {data.summary.accountAgeDays === 1 ? "" : "s"}
      </p>
    </div>
  );
}
