"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { adminApi } from "@/modules/admin/api";
import { AdminPageIntro, EmptyState, StatCard } from "@/modules/admin/ui";
import { AdminFilterField, AdminFilters, adminFilterControlClass } from "@/modules/admin/AdminFilters";
import {
  AreaChartCard,
  BarChartCard,
  ChartCard,
  DonutChart,
  CHART_COLORS,
} from "@/shared/charts";
import { PageLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";

type Analytics = Awaited<ReturnType<typeof adminApi.analytics>>;

export default function AdminAnalyticsPage() {
  const toast = useToast();
  const [data, setData] = useState<Analytics | null>(null);
  const [region, setRegion] = useState("");
  const [status, setStatus] = useState("");
  const [eventStatus, setEventStatus] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const analytics = await adminApi.analytics({
        region: region || undefined,
        status: status || undefined,
        eventStatus: eventStatus || undefined,
      });
      setData(analytics);
    } catch (err) {
      toast.error(userFacingError(err, "Failed to load analytics"));
    } finally {
      setLoading(false);
    }
  }, [region, status, eventStatus, toast]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <AdminPageIntro
        eyebrow="Admin · Analytics"
        title="Association charts"
        subtitle="Live visual breakdown of membership intake, users, leadership, events, and services."
      />

      <AdminFilters>
        <AdminFilterField label="Application region">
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
        <AdminFilterField label="Event status">
          <select
            value={eventStatus}
            onChange={(e) => setEventStatus(e.target.value)}
            className={adminFilterControlClass}
          >
            <option value="">All event statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </AdminFilterField>
      </AdminFilters>

      {loading ? <PageLoader label="Loading analytics" /> : null}
      {!loading && !data ? <EmptyState message="Analytics unavailable." /> : null}
      {!loading && data ? (
        <>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="APPLICATIONS" value={data.totals.applications} index={0} />
        <StatCard label="USERS" value={data.totals.users} index={1} />
        <StatCard label="EVENTS" value={data.totals.events} index={2} />
        <StatCard label="SEATS" value={data.totals.seats} index={3} />
        <StatCard label="SERVICES" value={data.totals.services} index={4} />
        <StatCard label="OFFICES" value={data.totals.offices} index={5} />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <ChartCard title="Applications by status" subtitle="Intake pipeline mix" delay={0.05}>
          <DonutChart data={data.applicationsByStatus} />
        </ChartCard>
        <ChartCard title="Membership pipeline" subtitle="Submitted → review → decision" delay={0.1}>
          <BarChartCard data={data.pipeline} horizontal color={CHART_COLORS[1]} />
        </ChartCard>
        <ChartCard
          title="Applications over time"
          subtitle="Last 6 months"
          delay={0.15}
          className="xl:col-span-2"
        >
          <AreaChartCard data={data.applicationsByMonth} />
        </ChartCard>
        <ChartCard title="Applications by region" delay={0.2}>
          <BarChartCard data={data.applicationsByRegion} color={CHART_COLORS[2]} />
        </ChartCard>
        <ChartCard title="Users by role" delay={0.25}>
          <DonutChart data={data.usersByRole} />
        </ChartCard>
        <ChartCard title="Users by status" delay={0.3}>
          <BarChartCard data={data.usersByStatus} color={CHART_COLORS[3]} />
        </ChartCard>
        <ChartCard title="Events by mode" delay={0.35}>
          <DonutChart data={data.eventsByMode} />
        </ChartCard>
        <ChartCard title="Events by status" delay={0.4}>
          <BarChartCard data={data.eventsByStatus} color={CHART_COLORS[0]} />
        </ChartCard>
        <ChartCard title="Executive seats by category" delay={0.45}>
          <DonutChart data={data.seatsByCategory} />
        </ChartCard>
        <ChartCard title="Services by audience" delay={0.5}>
          <BarChartCard data={data.servicesByAudience} color={CHART_COLORS[1]} />
        </ChartCard>
        <ChartCard title="Services publish state" delay={0.55}>
          <DonutChart data={data.servicesPublishState} />
        </ChartCard>
        <ChartCard title="Offices by region" delay={0.6}>
          <BarChartCard data={data.officesByRegion} color={CHART_COLORS[2]} />
        </ChartCard>
      </div>

      <p className="mt-8 text-sm text-muted">
        Need to act on intake?{" "}
        <Link href="/admin/membership/applications" className="text-brass hover:underline">
          Open applications queue →
        </Link>
      </p>
        </>
      ) : null}
    </div>
  );
}
