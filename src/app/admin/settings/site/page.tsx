"use client";

import { FormEvent, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { adminApi } from "@/modules/admin/api";
import { AdminPageIntro, EmptyState } from "@/modules/admin/ui";
import { LoadingButton, OverlayLoader, PageLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";

type Settings = {
  brand: string;
  shortName: string;
  tagline: string;
  executiveSeatCount: number;
};

export default function AdminSiteSettingsPage() {
  const toast = useToast();
  const [form, setForm] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await adminApi.getSiteSettings();
        if (alive) {
          setForm({
            brand: data.brand,
            shortName: data.shortName,
            tagline: data.tagline,
            executiveSeatCount: data.executiveSeatCount,
          });
        }
      } catch (err) {
        toast.error(userFacingError(err, "Failed to load settings"));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [toast]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      const updated = await adminApi.updateSiteSettings(form);
      setForm({
        brand: updated.brand,
        shortName: updated.shortName,
        tagline: updated.tagline,
        executiveSeatCount: updated.executiveSeatCount,
      });
      toast.success("Public site meta updated", "Settings saved");
    } catch (err) {
      toast.error(userFacingError(err, "Save failed"));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <PageLoader label="Loading settings" />;
  if (!form) return <EmptyState message="Settings unavailable." />;

  return (
    <div>
      <OverlayLoader open={saving} label="Saving settings…" />
      <AdminPageIntro
        eyebrow="System"
        title="Site settings"
        subtitle="Brand signals used by the homepage, footer, and public meta endpoints."
      />

      <motion.form
        onSubmit={onSubmit}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl space-y-5 border border-line bg-paper p-6 md:p-8"
      >
        <label className="block text-sm text-muted">
          Brand name
          <input
            required
            value={form.brand}
            onChange={(e) => setForm({ ...form, brand: e.target.value })}
            className="mt-2 w-full border border-line px-4 py-3 outline-none focus:border-brass"
          />
        </label>
        <label className="block text-sm text-muted">
          Short name
          <input
            required
            value={form.shortName}
            onChange={(e) => setForm({ ...form, shortName: e.target.value })}
            className="mt-2 w-full border border-line px-4 py-3 outline-none focus:border-brass"
          />
        </label>
        <label className="block text-sm text-muted">
          Tagline
          <textarea
            required
            rows={3}
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="mt-2 w-full border border-line px-4 py-3 outline-none focus:border-brass"
          />
        </label>
        <label className="block text-sm text-muted">
          Executive seat count
          <input
            required
            type="number"
            min={1}
            max={100}
            value={form.executiveSeatCount}
            onChange={(e) =>
              setForm({ ...form, executiveSeatCount: Number(e.target.value || 0) })
            }
            className="mt-2 w-full border border-line px-4 py-3 outline-none focus:border-brass"
          />
        </label>
        <LoadingButton type="submit" loading={saving} loadingLabel="Saving…">
          Save settings
        </LoadingButton>
      </motion.form>
    </div>
  );
}
