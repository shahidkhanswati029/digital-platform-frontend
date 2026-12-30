import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PageHero } from "@/shared/layout/PageHero";
import { PageLoader } from "@/shared/feedback";
import { getPublicOfficials } from "@/shared/api/public-data";
import { SiteImage } from "@/shared/ui/SiteImage";

type Props = { params: Promise<{ code: string }> };

async function OfficialsBody({ params }: Props) {
  const { code } = await params;
  const group = await getPublicOfficials(code);
  if (!group) notFound();
  return (
    <>
      <PageHero title={group.name} subtitle={group.term || "Association leadership"} eyebrow="Executive" />
      <section className="container-page grid gap-4 py-16 md:grid-cols-2 md:py-24">
        {group.people.length ? (
          group.people.map((person) => (
            <article key={person.id} className="border border-line bg-paper p-6">
              {person.photoUrl ? (
                <div className="relative mb-4 h-40 overflow-hidden bg-charcoal">
                  <SiteImage src={person.photoUrl} alt={person.name} fill className="object-cover" sizes="320px" />
                </div>
              ) : null}
              <p className="text-xs tracking-wide text-brass">{person.title}</p>
              <h2 className="mt-2 font-display text-3xl text-ink">{person.name}</h2>
              {person.company ? <p className="mt-2 text-sm text-muted">{person.company}</p> : null}
            </article>
          ))
        ) : (
          <p className="text-muted md:col-span-2">The official list for this page is not published yet.</p>
        )}
      </section>
    </>
  );
}

export default function OfficialsPage(props: Props) {
  return (
    <Suspense fallback={<PageLoader label="Loading leadership" />}>
      <OfficialsBody {...props} />
    </Suspense>
  );
}
