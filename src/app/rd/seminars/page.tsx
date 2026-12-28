import { Suspense } from "react";
import { PageHero } from "@/shared/layout/PageHero";
import { PageLoader } from "@/shared/feedback";
import { getPublicSeminars } from "@/shared/api/public-data";

export const metadata = { title: "Work Seminars" };

async function SeminarsBody() {
  const rows = await getPublicSeminars();
  return (
    <>
      <PageHero title="Work Seminars / Meetings" subtitle="Member briefings organised by the association." eyebrow="R&D Cell" />
      <section className="container-page space-y-4 py-16 md:py-24">
        {rows.map((row) => (
          <article key={row.id} className="border border-line bg-paper p-6">
            <p className="text-xs text-brass">{row.location}</p>
            <h2 className="mt-2 font-display text-3xl">{row.title}</h2>
            <p className="mt-3 text-sm text-muted">{row.summary}</p>
          </article>
        ))}
      </section>
    </>
  );
}

export default function SeminarsPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading seminars" />}>
      <SeminarsBody />
    </Suspense>
  );
}
