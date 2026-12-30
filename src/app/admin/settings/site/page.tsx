"use client";

import { FormEvent, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { adminApi } from "@/modules/admin/api";
import { MediaField } from "@/modules/admin/MediaField";
import { AdminPageIntro, EmptyState } from "@/modules/admin/ui";
import { LoadingButton, OverlayLoader, PageLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";

type Settings = Record<string, string | number | boolean>;

const TEXT_FIELDS: Array<{ key: string; label: string; area?: boolean }> = [
  { key: "brand", label: "Brand name" },
  { key: "shortName", label: "Short name" },
  { key: "tagline", label: "Tagline", area: true },
  { key: "facebookUrl", label: "Facebook URL" },
  { key: "instagramUrl", label: "Instagram URL" },
  { key: "footerStrapline", label: "Footer strapline" },
  { key: "homeHeroEyebrow", label: "Home hero eyebrow" },
  { key: "homeApplyLabel", label: "Home apply button" },
  { key: "homeLoginLabel", label: "Home login button" },
  { key: "homeRegionsHeading", label: "Home regions heading" },
  { key: "homeLeadershipLabel", label: "Home leadership label" },
  { key: "homeTechnicalLabel", label: "Home technical label" },
  { key: "homeTechnicalHeading", label: "Home technical heading", area: true },
  { key: "homeServicesLabel", label: "Home services label" },
  { key: "homeServicesHeading", label: "Home services heading" },
  { key: "loginTitle", label: "Login title" },
  { key: "loginSubtitle", label: "Login subtitle" },
  { key: "defaultEyebrow", label: "Default page eyebrow" },
  { key: "announcement", label: "Announcement bar", area: true },
  { key: "logoAlt", label: "Logo alt text" },
  { key: "heroImageAlt", label: "Home hero alt text" },
  { key: "loginImageAlt", label: "Login image alt text" },
];

const IMAGE_FIELDS: Array<{ key: string; label: string; fallback?: string }> = [
  { key: "logoUrl", label: "Association logo", fallback: "/images/plgmea-logo.png" },
  { key: "faviconUrl", label: "Favicon" },
  { key: "shareImageUrl", label: "Share image" },
  { key: "heroImageUrl", label: "Home hero photograph", fallback: "/images/hero-leather-atelier.jpg" },
  { key: "loginImageUrl", label: "Login photograph", fallback: "/images/hero-leather-atelier.jpg" },
  { key: "technicalImageUrl", label: "Technical assistance photograph", fallback: "/images/section-technical.jpg" },
  { key: "garmentsImageUrl", label: "Garments / events photograph", fallback: "/images/section-garments.jpg" },
  { key: "officesImageUrl", label: "Offices photograph", fallback: "/images/section-offices.jpg" },
  { key: "leadershipImageUrl", label: "Leadership photograph", fallback: "/images/section-leadership.jpg" },
];

function withCurrentLook(data: Settings): Settings {
  const next = { ...data };
  for (const field of IMAGE_FIELDS) {
    if (field.fallback && !String(next[field.key] || "").trim()) next[field.key] = field.fallback;
  }
  if (
    !String(next.homeTechnicalHeading || "").trim() ||
    next.homeTechnicalHeading === "From development to logistics." ||
    next.homeTechnicalHeading === "From development\\nto logistics."
  ) {
    next.homeTechnicalHeading = "From development\nto logistics.";
  }
  return next;
}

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
        if (alive) setForm(withCurrentLook(data as Settings));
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
      setForm(withCurrentLook(updated as Settings));
      toast.success("Public site settings updated", "Settings saved");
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
        subtitle="Brand, logo, photographs, social links, and public copy used across the website."
      />

      <motion.form
        onSubmit={onSubmit}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl space-y-5 border border-line bg-paper p-6 md:p-8"
      >
        {TEXT_FIELDS.map((field) => (
          <label key={field.key} className="block text-sm text-muted">
            {field.label}
            {field.area ? (
              <textarea
                rows={3}
                value={String(form[field.key] ?? "")}
                onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                className="mt-2 w-full border border-line px-4 py-3 outline-none focus:border-brass"
              />
            ) : (
              <input
                value={String(form[field.key] ?? "")}
                onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                className="mt-2 w-full border border-line px-4 py-3 outline-none focus:border-brass"
              />
            )}
          </label>
        ))}
        <label className="block text-sm text-muted">
          Executive seat count
          <input
            required
            type="number"
            min={1}
            max={100}
            value={Number(form.executiveSeatCount || 22)}
            onChange={(e) => setForm({ ...form, executiveSeatCount: Number(e.target.value || 0) })}
            className="mt-2 w-full border border-line px-4 py-3 outline-none focus:border-brass"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input
            type="checkbox"
            checked={Boolean(form.announcementEnabled)}
            onChange={(e) => setForm({ ...form, announcementEnabled: e.target.checked })}
          />
          Show announcement bar
        </label>
        {IMAGE_FIELDS.map((field) => (
          <MediaField
            key={field.key}
            label={field.label}
            value={String(form[field.key] ?? "")}
            onChange={(url) => setForm({ ...form, [field.key]: url })}
          />
        ))}
        <LoadingButton type="submit" loading={saving} loadingLabel="Saving…">
          Save settings
        </LoadingButton>
      </motion.form>
    </div>
  );
}
