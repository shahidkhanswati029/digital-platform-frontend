"use client";
import { useState } from "react";
import { ResourceDesk } from "@/modules/admin/ResourceDesk";
import { RESOURCE_CONFIGS } from "@/modules/admin/resources";

const TABS = [
  ["seats", "Seats"],
  ["secretariat", "Secretariat"],
  ["officialGroups", "Official groups"],
  ["officialPeople", "Official people"],
  ["committees", "Committees"],
  ["committeeMembers", "Committee members"],
] as const;

export default function AdminLeadershipPage() {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("seats");
  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`border px-4 py-2 text-xs tracking-wide ${tab === key ? "border-ink bg-ink text-paper" : "border-line bg-paper"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <ResourceDesk config={RESOURCE_CONFIGS[tab]} />
    </div>
  );
}
