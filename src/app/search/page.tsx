import { Suspense } from "react";
import Link from "next/link";
import { PageHero } from "@/shared/layout/PageHero";
import { PageLoader } from "@/shared/feedback";
import { associationApi } from "@/modules/association/api";
import { AskLga } from "@/modules/rag/AskLga";

export const metadata = { title: "Search" };

type Props = { searchParams: Promise<{ q?: string }> };

async function SearchBody({ searchParams }: Props) {
  const { q = "" } = await searchParams;
  const result = q ? await associationApi.search(q) : { members: [], pages: [], services: [] };

  return (
    <>
      <PageHero title="Search" subtitle="Ask LGA or find members, pages and services." eyebrow="Directory" />
      <section className="container-page py-16 md:py-24">
        <AskLga />
        <form className="mb-10 flex gap-3" action="/search">
          <input
            name="q"
            defaultValue={q}
            required
            placeholder="Search members"
            className="flex-1 border border-line bg-paper px-4 py-3 text-sm outline-none focus:border-brass"
          />
          <button className="brass-gradient rounded-[2px] px-5 py-3 text-sm font-semibold text-brand-ink">
            Search
          </button>
        </form>
        {q ? (
          <div className="space-y-10">
            <div>
              <h2 className="font-display text-3xl">Members</h2>
              <ul className="mt-4 space-y-2 text-sm">
                {result.members.map((m) => (
                  <li key={m.id}>
                    <Link href={`/directory?q=${encodeURIComponent(m.companyName)}`} className="text-ink hover:text-brass">
                      {m.companyName}
                    </Link>
                    <span className="text-muted"> · {m.contactPerson}</span>
                  </li>
                ))}
                {result.members.length === 0 ? <li className="text-muted">No members matched.</li> : null}
              </ul>
            </div>
            <div>
              <h2 className="font-display text-3xl">Pages</h2>
              <ul className="mt-4 space-y-2 text-sm">
                {result.pages.map((p) => (
                  <li key={p.slug}>
                    {p.title} — {p.summary}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-display text-3xl">Services</h2>
              <ul className="mt-4 space-y-2 text-sm">
                {result.services.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/services/${s.slug}`} className="hover:text-brass">
                      {s.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </section>
    </>
  );
}

export default function SearchPage(props: Props) {
  return (
    <Suspense fallback={<PageLoader label="Searching" />}>
      <SearchBody {...props} />
    </Suspense>
  );
}
