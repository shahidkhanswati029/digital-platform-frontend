import { Suspense } from "react";
import Link from "next/link";
import { PageHero } from "@/shared/layout/PageHero";
import { PaginationLinks } from "@/shared/ui/PaginationLinks";
import { PageLoader } from "@/shared/feedback";
import { getPublicDirectory, getPublicMeta } from "@/shared/api/public-data";
import { pageChrome } from "@/shared/site/chrome";

export const metadata = { title: "Member Directory" };

type Props = { searchParams: Promise<{ page?: string; zone?: string; q?: string; class?: string }> };

async function DirectoryBody({ searchParams }: Props) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const zone = params.zone === "NORTH" || params.zone === "SOUTH" ? params.zone : undefined;
  const result = await getPublicDirectory({
    page,
    limit: 20,
    zone,
    q: params.q,
    class: params.class,
  });
  const rows = result.data;
  const meta = result.meta;
  const chrome = pageChrome(await getPublicMeta(), "directory");

  function hrefFor(next: number) {
    const q = new URLSearchParams();
    q.set("page", String(next));
    if (zone) q.set("zone", zone);
    if (params.q) q.set("q", params.q);
    return `/directory?${q.toString()}`;
  }

  return (
    <>
      <PageHero title={chrome.title} subtitle={chrome.subtitle} eyebrow={chrome.eyebrow} />
      <section className="container-page py-16 md:py-24">
        <form className="mb-8 grid gap-3 md:grid-cols-[1fr_180px_auto]" action="/directory">
          <input
            name="q"
            defaultValue={params.q || ""}
            placeholder="Search members"
            className="border border-line bg-paper px-4 py-3 text-sm outline-none focus:border-brass"
          />
          <select
            name="zone"
            defaultValue={zone || ""}
            className="border border-line bg-paper px-4 py-3 text-sm outline-none focus:border-brass"
          >
            <option value="">All zones</option>
            <option value="NORTH">Northern Zone</option>
            <option value="SOUTH">Southern Zone</option>
          </select>
          <button className="brass-gradient rounded-[2px] px-5 py-3 text-sm font-semibold text-brand-ink">
            Search
          </button>
        </form>

        <div className="mb-6 flex flex-wrap gap-2 text-xs">
          <Link href="/directory" className="border border-line px-3 py-2 hover:border-brass">
            All
          </Link>
          <Link href="/directory?zone=NORTH" className="border border-line px-3 py-2 hover:border-brass">
            Northern Zone
          </Link>
          <Link href="/directory?zone=SOUTH" className="border border-line px-3 py-2 hover:border-brass">
            Southern Zone
          </Link>
        </div>

        {rows.length === 0 ? (
          <p className="border border-line bg-paper p-8 text-center text-sm text-muted">
            {params.q || zone
              ? "No members match this search."
              : "Directory records could not be loaded. The server may not be responding. Please try again shortly."}
          </p>
        ) : (
        <div className="overflow-x-auto border border-line">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-mist text-xs tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Zone</th>
                <th className="px-4 py-3">Phone / Email</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-line">
                  <td className="px-4 py-3 text-brass">{row.memberNo || "—"}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">{row.companyName}</p>
                    <p className="text-xs text-muted">{row.address}</p>
                  </td>
                  <td className="px-4 py-3 text-muted">{row.contactPerson}</td>
                  <td className="px-4 py-3">{row.zone === "NORTH" ? "Northern" : "Southern"}</td>
                  <td className="px-4 py-3 text-muted">
                    <p>{row.cell || row.landline || "—"}</p>
                    <p className="text-xs">{row.email}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
        {meta ? (
          <PaginationLinks
            meta={meta}
            prevHref={page > 1 ? hrefFor(page - 1) : null}
            nextHref={page < meta.totalPages ? hrefFor(page + 1) : null}
          />
        ) : null}
      </section>
    </>
  );
}

export default function DirectoryPage(props: Props) {
  return (
    <Suspense fallback={<PageLoader label="Loading directory" />}>
      <DirectoryBody {...props} />
    </Suspense>
  );
}
