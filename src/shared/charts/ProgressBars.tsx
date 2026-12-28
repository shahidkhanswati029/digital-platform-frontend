"use client";

import { motion } from "framer-motion";

type Step = { name: string; value: number; active?: boolean };

export function ProgressBars({ data }: { data: Step[] }) {
  if (!data.length) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted">No data yet</div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-center gap-4 px-2">
      {data.map((step, i) => (
        <div key={step.name}>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className={step.active ? "font-semibold text-ink" : "text-muted"}>
              {step.name}
            </span>
            <span className="text-brass">{step.value ? "Done" : "Pending"}</span>
          </div>
          <div className="h-2 overflow-hidden bg-mist">
            <motion.div
              className={`h-full ${step.active ? "bg-brass" : step.value ? "bg-leather" : "bg-line"}`}
              initial={{ width: 0 }}
              animate={{ width: step.value ? "100%" : "8%" }}
              transition={{ delay: 0.08 * i, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
