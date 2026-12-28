import { Suspense } from "react";
import { PageHero } from "@/shared/layout/PageHero";
import { PageLoader } from "@/shared/feedback";
import { getPublicContacts } from "@/shared/api/public-data";

export const metadata = { title: "Foreign Embassies" };

async function EmbassiesBody() {
  const rows = await getPublicContacts("EMBASSY");
  return (
    <>
      <PageHero
        title="Foreign Embassies in Pakistan"
        subtitle="Directory of foreign ambassadors and missions relevant to member travel and trade."
        eyebrow="R&D Cell"
      />
      <section className="container-page grid gap-4 py-16 md:grid-cols-2 md:py-24">
        {rows.map((row) => (
          <article key={row.id} className="border border-line bg-paper p-6">
            <p className="text-xs text-brass">{row.country}</p>
            <h2 className="mt-2 font-display text-2xl">{row.name}</h2>
            {row.personName ? (
              <p className="mt-3 text-sm text-ink">
                {row.personName}
                {row.designation ? <span className="text-muted"> · {row.designation}</span> : null}
              </p>
            ) : null}
            {row.address ? <p className="mt-2 text-sm text-muted">{row.address}</p> : <p className="mt-2 text-sm text-muted">{row.city}</p>}
            {row.phone ? (
              <a href={`tel:${row.phone.replace(/[^\d+]/g, "")}`} className="mt-2 inline-block text-sm text-muted hover:text-brass">
                {row.phone}
              </a>
            ) : null}
            {row.website ? (
              <a href={row.website} className="mt-3 inline-block text-sm text-brass" target="_blank" rel="noreferrer">
                Official site →
              </a>
            ) : null}
          </article>
        ))}
      </section>
    </>
  );
}

export default function EmbassiesPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading embassies" />}>
      <EmbassiesBody />
    </Suspense>
  );
}
