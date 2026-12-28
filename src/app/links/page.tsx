import { Suspense } from "react";
import { PageHero } from "@/shared/layout/PageHero";
import { PageLoader } from "@/shared/feedback";
import { getPublicLinks } from "@/shared/api/public-data";

export const metadata = { title: "Important Links" };

async function LinksBody() {
  const rows = await getPublicLinks();
  return (
    <>
      <PageHero title="Important Links" subtitle="Government, trade and travel resources used by members." eyebrow="Resources" />
      <section className="container-page grid gap-4 py-16 md:grid-cols-2 md:py-24">
        {rows.map((row) => (
          <a
            key={row.id}
            href={row.url}
            target="_blank"
            rel="noreferrer"
            className="border border-line bg-paper p-6 hover:border-brass/40"
          >
            <p className="text-xs text-brass">{row.category}</p>
            <p className="mt-2 font-display text-2xl text-ink">{row.title}</p>
            <p className="mt-2 text-xs text-muted">{row.url}</p>
          </a>
        ))}
      </section>
    </>
  );
}

export default function LinksPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading links" />}>
      <LinksBody />
    </Suspense>
  );
}
