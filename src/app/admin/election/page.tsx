"use client";
import { useState } from "react";
import { ResourceDesk } from "@/modules/admin/ResourceDesk";
import { RESOURCE_CONFIGS } from "@/modules/admin/resources";

export default function AdminElectionPage() {
  const [tab, setTab] = useState<"election" | "voters">("election");
  return (
    <div>
      <div className="mb-6 flex gap-2">
        {(["election", "voters"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`border px-4 py-2 text-xs tracking-wide ${tab === item ? "border-ink bg-ink text-paper" : "border-line bg-paper"}`}
          >
            {item === "election" ? "Notice" : "Voters"}
          </button>
        ))}
      </div>
      <ResourceDesk config={tab === "election" ? RESOURCE_CONFIGS.election : RESOURCE_CONFIGS.voters} />
    </div>
  );
}
