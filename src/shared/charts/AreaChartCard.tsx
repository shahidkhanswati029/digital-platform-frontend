"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { axisTick, chartTooltipStyle } from "./theme";

type Point = { label: string; count: number };

export function AreaChartCard({ data }: { data: Point[] }) {
  if (!data.length) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted">No data yet</div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="brassFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#B8956C" stopOpacity={0.45} />
            <stop offset="100%" stopColor="#B8956C" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" />
        <XAxis dataKey="label" tick={axisTick} />
        <YAxis tick={axisTick} allowDecimals={false} />
        <Tooltip contentStyle={chartTooltipStyle} />
        <Area
          type="monotone"
          dataKey="count"
          stroke="#B8956C"
          strokeWidth={2}
          fill="url(#brassFill)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
