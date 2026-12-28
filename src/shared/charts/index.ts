"use client";

import dynamic from "next/dynamic";

export { ChartCard } from "./ChartCard";
export { CHART_COLORS } from "./theme";

export const DonutChart = dynamic(
  () => import("./DonutChart").then((mod) => ({ default: mod.DonutChart })),
  { ssr: false }
);

export const BarChartCard = dynamic(
  () => import("./BarChartCard").then((mod) => ({ default: mod.BarChartCard })),
  { ssr: false }
);

export const AreaChartCard = dynamic(
  () => import("./AreaChartCard").then((mod) => ({ default: mod.AreaChartCard })),
  { ssr: false }
);

export const ProgressBars = dynamic(
  () => import("./ProgressBars").then((mod) => ({ default: mod.ProgressBars })),
  { ssr: false }
);
