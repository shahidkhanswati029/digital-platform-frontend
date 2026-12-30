"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { adminApi } from "@/modules/admin/api";
import { AdminPageIntro, EmptyState, Panel } from "@/modules/admin/ui";
import { AdminFilterField, AdminFilters, adminFilterControlClass } from "@/modules/admin/AdminFilters";
import { PageLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";
import { displayOfficeRegionLabel, displayRegionDescription, displayRegionName } from "@/shared/regions";

type Office = {
  id: string;
  city: string;
  regionLabel: string;
  addressLine1: string;
  phone: string;
  email: string;
};

type Region = {
  id: string;
  code: string;
  name: string;
  description: string;
};

export default function AdminOfficesPage() {
  const toast = useToast();
  const [offices, setOffices] = useState<Office[]>([]);
  const [regions, setRegions] = useState<Region[]>([]);
  const [q, setQ] = useState("");
  const [region, setRegion] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApi.presence({
        q: q.trim() || undefined,
        region: region || undefined,
      });
      setOffices(data.offices as Office[]);
      setRegions(data.regions as Region[]);
    } catch (err) {
      toast.error(userFacingError(err, "Failed to load offices"));
    } finally {
      setLoading(false);
    }
  }, [q, region, toast]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <AdminPageIntro
        eyebrow="Presence"
        title="Regions & offices"
        subtitle="North (Sialkot) and South & Central (Karachi) offices used across the public site."
      />

      <AdminFilters>
        <AdminFilterField label="Search">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="City, region, address, phone"
            className={adminFilterControlClass}
          />
        </AdminFilterField>
        <AdminFilterField label="Region">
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
      </AdminFilters>

      {loading ? <PageLoader label="Loading offices" /> : null}

      <div className={`grid gap-6 lg:grid-cols-2 ${loading ? "hidden" : ""}`}>
        <Panel title="Regions">
          {regions.length === 0 ? (
            <EmptyState message={q || region ? "No regions match these filters." : "No regions found."} />
          ) : (
            <ul className="space-y-4">
              {regions.map((region, i) => (
                <motion.li
                  key={region.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.06 * i }}
                  className="border-l-2 border-brass pl-4"
                >
                  <p className="text-sm font-semibold text-ink">{displayRegionName(region.code, region.name)}</p>
                  <p className="text-xs text-brass">{region.code}</p>
                  <p className="mt-1 text-sm text-muted">{displayRegionDescription(region.code, region.description)}</p>
                </motion.li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Offices" delay={0.1}>
          {offices.length === 0 ? (
            <EmptyState message={q || region ? "No offices match these filters." : "No offices found."} />
          ) : (
            <div className="space-y-3">
              {offices.map((office, i) => (
                <motion.article
                  key={office.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 * i }}
                  whileHover={{ y: -3 }}
                  className="border border-line bg-mist/40 p-4"
                >
                  <p className="text-[11px] tracking-[0.18em] text-brass">
                    {displayOfficeRegionLabel(office.city, office.regionLabel).toUpperCase()}
                  </p>
                  <h2 className="mt-2 font-display text-3xl text-ink">{office.city}</h2>
                  <p className="mt-2 text-sm text-muted">{office.addressLine1}</p>
                  <p className="mt-3 text-xs text-muted">
                    {office.phone} · {office.email}
                  </p>
                </motion.article>
              ))}
            </div>
          )}
        </Panel>
      </div>
    </div>
  );
}
