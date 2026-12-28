import { Suspense } from "react";
import { PageHero } from "@/shared/layout/PageHero";
import { PageLoader } from "@/shared/feedback";
import { getPublicFairs } from "@/shared/api/public-data";

export const metadata = { title: "Trade Fairs" };

async function FairsBody() {
  const rows = await getPublicFairs();
  return (
    <>
      <PageHero title="Trade Fair and Exhibitions" subtitle="Association participation and member pavilions." eyebrow="R&D Cell" />
      <section className="container-page grid gap-4 py-16 md:grid-cols-2 md:py-24">
        {rows.map((row) => (
          <article key={row.id} className="border border-line bg-paper p-6">
            <p className="text-xs text-brass">{row.city} · {row.country}</p>
            <h2 className="mt-2 font-display text-3xl">{row.name}</h2>
            <p className="mt-3 text-sm text-muted">{row.description}</p>
          </article>
        ))}
      </section>
    </>
  );
}

export default function FairsPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading fairs" />}>
      <FairsBody />
    </Suspense>
  );
}
