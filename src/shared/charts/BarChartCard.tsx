"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CHART_COLORS, axisTick, chartTooltipStyle } from "./theme";

type Point = { name: string; value: number };

export function BarChartCard({
  data,
  color = CHART_COLORS[0],
  horizontal = false,
}: {
  data: Point[];
  color?: string;
  horizontal?: boolean;
}) {
  if (!data.length || data.every((d) => d.value === 0)) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted">No data yet</div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart
        data={data}
        layout={horizontal ? "vertical" : "horizontal"}
        margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
      >
        <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" />
        {horizontal ? (
          <>
            <XAxis type="number" tick={axisTick} allowDecimals={false} />
            <YAxis type="category" dataKey="name" width={110} tick={axisTick} />
          </>
        ) : (
          <>
            <XAxis dataKey="name" tick={axisTick} interval={0} angle={-15} textAnchor="end" height={50} />
            <YAxis tick={axisTick} allowDecimals={false} />
          </>
        )}
        <Tooltip contentStyle={chartTooltipStyle} cursor={{ fill: "rgba(184,149,108,0.08)" }} />
        <Bar dataKey="value" fill={color} radius={[2, 2, 0, 0]} maxBarSize={42} />
      </BarChart>
    </ResponsiveContainer>
  );
}
