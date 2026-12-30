"use client";

import { FormEvent, useEffect, useState } from "react";
import { adminApi } from "@/modules/admin/api";
import { AdminPageIntro, EmptyState } from "@/modules/admin/ui";
import { LoadingButton, OverlayLoader, PageLoader, useToast } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";
import { DEFAULT_HUBS, DEFAULT_PAGES } from "@/shared/site/chrome";
import type { SiteChromePage, SiteHubCard } from "@/shared/api/client";

export default function AdminChromePage() {
  const toast = useToast();
  const [pages, setPages] = useState<Record<string, SiteChromePage>>(DEFAULT_PAGES);
  const [hubs, setHubs] = useState<{ membership: SiteHubCard[]; leadership: SiteHubCard[]; rd: SiteHubCard[] }>({
    membership: [...DEFAULT_HUBS.membership],
    leadership: [...DEFAULT_HUBS.leadership],
    rd: [...DEFAULT_HUBS.rd],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const settings = await adminApi.getSiteSettings();
        const chrome = (settings.chromeJson || {}) as {
          pages?: Record<string, SiteChromePage>;
          hubs?: { membership?: SiteHubCard[]; leadership?: SiteHubCard[]; rd?: SiteHubCard[] };
        };
        setPages({ ...DEFAULT_PAGES, ...(chrome.pages || {}) });
        setHubs({
          membership: chrome.hubs?.membership?.length ? chrome.hubs.membership : [...DEFAULT_HUBS.membership],
          leadership: chrome.hubs?.leadership?.length ? chrome.hubs.leadership : [...DEFAULT_HUBS.leadership],
          rd: chrome.hubs?.rd?.length ? chrome.hubs.rd : [...DEFAULT_HUBS.rd],
        });
      } catch (err) {
        toast.error(userFacingError(err, "Failed to load page chrome"));
      } finally {
        setLoading(false);
      }
    })();
  }, [toast]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.updateSiteSettings({ chromeJson: { pages, hubs } });
      toast.success("Page titles and hub cards updated", "Page chrome");
    } catch (err) {
      toast.error(userFacingError(err, "Save failed"));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <PageLoader label="Loading page chrome" />;
  if (!pages) return <EmptyState message="Page chrome unavailable." />;

  return (
    <div>
      <OverlayLoader open={saving} label="Saving page chrome…" />
      <AdminPageIntro
        eyebrow="Content"
        title="Page chrome"
        subtitle="Edit public page titles, subtitles, and hub cards without changing routes."
      />
      <form onSubmit={onSubmit} className="space-y-8">
        <section className="border border-line bg-paper p-6">
          <h2 className="font-display text-2xl">Page heroes</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {Object.entries(pages).map(([key, page]) => (
              <div key={key} className="border border-line p-4">
                <p className="text-xs tracking-wide text-brass">{key}</p>
                <input value={page.title} onChange={(e) => setPages({ ...pages, [key]: { ...page, title: e.target.value } })} className="mt-2 w-full border border-line px-3 py-2 text-sm" />
                <input value={page.subtitle} onChange={(e) => setPages({ ...pages, [key]: { ...page, subtitle: e.target.value } })} className="mt-2 w-full border border-line px-3 py-2 text-sm" />
                <input value={page.eyebrow} onChange={(e) => setPages({ ...pages, [key]: { ...page, eyebrow: e.target.value } })} className="mt-2 w-full border border-line px-3 py-2 text-sm" />
              </div>
            ))}
          </div>
        </section>
        {(["membership", "leadership", "rd"] as const).map((hub) => (
          <section key={hub} className="border border-line bg-paper p-6">
            <h2 className="font-display text-2xl">{hub} hub cards</h2>
            <div className="mt-4 space-y-3">
              {hubs[hub].map((card, index) => (
                <div key={`${hub}-${card.href}`} className="grid gap-2 md:grid-cols-2">
                  <input
                    value={card.title}
                    onChange={(e) => {
                      const next = [...hubs[hub]];
                      next[index] = { ...card, title: e.target.value };
                      setHubs({ ...hubs, [hub]: next });
                    }}
                    className="border border-line px-3 py-2 text-sm"
                  />
                  <input
                    value={card.text}
                    onChange={(e) => {
                      const next = [...hubs[hub]];
                      next[index] = { ...card, text: e.target.value };
                      setHubs({ ...hubs, [hub]: next });
                    }}
                    className="border border-line px-3 py-2 text-sm"
                  />
                </div>
              ))}
            </div>
          </section>
        ))}
        <LoadingButton type="submit" loading={saving}>Save page chrome</LoadingButton>
      </form>
    </div>
  );
}
