import { Suspense } from "react";
import { PageHero } from "@/shared/layout/PageHero";
import { PageLoader } from "@/shared/feedback";
import { getPublicBulletin } from "@/shared/api/public-data";

export const metadata = { title: "Monthly Bulletin" };

async function BulletinBody() {
  const rows = await getPublicBulletin();
  return (
    <>
      <PageHero title="Monthly Bulletin" subtitle="Association bulletin archive for members and partners." eyebrow="Services" />
      <section className="container-page space-y-4 py-16 md:py-24">
        {rows.map((row) => (
          <article key={row.id} className="border border-line bg-paper p-6">
            <p className="text-xs text-brass">
              {row.month}/{row.year}
            </p>
            <h2 className="mt-2 font-display text-3xl text-ink">{row.title}</h2>
            <p className="mt-3 text-sm text-muted">{row.summary}</p>
          </article>
        ))}
      </section>
    </>
  );
}

export default function BulletinPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading bulletin" />}>
      <BulletinBody />
    </Suspense>
  );
}
