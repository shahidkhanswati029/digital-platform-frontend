import { Suspense } from "react";
import { PageHero } from "@/shared/layout/PageHero";
import { PageLoader } from "@/shared/feedback";
import { getPublicContacts } from "@/shared/api/public-data";

export const metadata = { title: "Commercial Counsellors" };

async function CounselorsBody() {
  const rows = await getPublicContacts("COUNSELOR");
  return (
    <>
      <PageHero
        title="Pakistan Commercial Counsellors Abroad"
        subtitle="Trade posts that support leather garment exporters."
        eyebrow="R&D Cell"
      />
      <section className="container-page grid gap-4 py-16 md:grid-cols-2 md:py-24">
        {rows.map((row) => (
          <article key={row.id} className="border border-line bg-paper p-6">
            <p className="text-xs text-brass">{row.country}</p>
            <h2 className="mt-2 font-display text-2xl">{row.name}</h2>
            <p className="mt-2 text-sm text-muted">{row.city}</p>
          </article>
        ))}
      </section>
    </>
  );
}

export default function CounselorsPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading counsellors" />}>
      <CounselorsBody />
    </Suspense>
  );
}
