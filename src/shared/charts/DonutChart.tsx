"use client";

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import { CHART_COLORS, chartTooltipStyle } from "./theme";

type Slice = { name: string; value: number };

export function DonutChart({ data }: { data: Slice[] }) {
  const safe = data.filter((d) => d.value > 0);
  if (!safe.length) {
    return <EmptyChart />;
  }

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={safe}
          dataKey="value"
          nameKey="name"
          innerRadius="55%"
          outerRadius="78%"
          paddingAngle={2}
          stroke="var(--paper)"
        >
          {safe.map((_, i) => (
            <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={chartTooltipStyle} />
        <Legend wrapperStyle={{ fontSize: 12, color: "var(--muted)" }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

function EmptyChart() {
  return (
    <div className="flex h-full items-center justify-center text-sm text-muted">
      No data yet
    </div>
  );
}
