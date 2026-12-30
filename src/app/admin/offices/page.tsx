"use client";
import { useState } from "react";
import { ResourceDesk } from "@/modules/admin/ResourceDesk";
import { RESOURCE_CONFIGS } from "@/modules/admin/resources";

export default function AdminOfficesPage() {
  const [tab, setTab] = useState<"offices" | "regions">("offices");
  return (
    <div>
      <div className="mb-6 flex gap-2">
        {(["offices", "regions"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`border px-4 py-2 text-xs tracking-wide ${tab === item ? "border-ink bg-ink text-paper" : "border-line bg-paper"}`}
          >
            {item === "offices" ? "Offices" : "Regions"}
          </button>
        ))}
      </div>
      <ResourceDesk config={RESOURCE_CONFIGS[tab]} />
    </div>
  );
}
