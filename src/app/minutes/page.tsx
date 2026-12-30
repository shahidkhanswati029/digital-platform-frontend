import { Suspense } from "react";
import { PageHero } from "@/shared/layout/PageHero";
import { PageLoader } from "@/shared/feedback";
import { getPublicMeta, getPublicMinutes } from "@/shared/api/public-data";
import { pageChrome } from "@/shared/site/chrome";

export const metadata = { title: "Minutes of Meeting" };

function formatWhen(iso: string) {
  return new Intl.DateTimeFormat("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Karachi",
  }).format(new Date(iso));
}

async function MinutesBody() {
  const [rows, meta] = await Promise.all([getPublicMinutes(), getPublicMeta()]);
  const chrome = pageChrome(meta, "minutes");
  return (
    <>
      <PageHero title={chrome.title} subtitle={chrome.subtitle} eyebrow={chrome.eyebrow} />
      <section className="container-page space-y-4 py-16 md:py-24">
        {rows.map((row) => (
          <article key={row.id} className="border border-line bg-paper p-6">
            <p className="text-xs text-brass">{formatWhen(row.heldOn)} · {row.venue}</p>
            <h2 className="mt-2 font-display text-3xl text-ink">{row.title}</h2>
            <p className="mt-3 text-sm text-muted">{row.summary}</p>
            {row.fileUrl ? (
              <a href={row.fileUrl} target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm text-brass hover:underline">
                Download minutes
              </a>
            ) : null}
          </article>
        ))}
      </section>
    </>
  );
}

export default function MinutesPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading minutes" />}>
      <MinutesBody />
    </Suspense>
  );
}
