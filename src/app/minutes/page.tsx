import { Suspense } from "react";
import { PageHero } from "@/shared/layout/PageHero";
import { PageLoader } from "@/shared/feedback";
import { getPublicMinutes } from "@/shared/api/public-data";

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
  const rows = await getPublicMinutes();
  return (
    <>
      <PageHero title="Minutes of Meeting" subtitle="AGM and executive board records." eyebrow="Association" />
      <section className="container-page space-y-4 py-16 md:py-24">
        {rows.map((row) => (
          <article key={row.id} className="border border-line bg-paper p-6">
            <p className="text-xs text-brass">{formatWhen(row.heldOn)} · {row.venue}</p>
            <h2 className="mt-2 font-display text-3xl text-ink">{row.title}</h2>
            <p className="mt-3 text-sm text-muted">{row.summary}</p>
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
