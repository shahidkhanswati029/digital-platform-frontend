import { Suspense } from "react";
import { PageHero } from "@/shared/layout/PageHero";
import { PageLoader } from "@/shared/feedback";
import { getPublicVoters } from "@/shared/api/public-data";

export const metadata = { title: "Voters List" };

async function VotersBody() {
  const rows = await getPublicVoters();
  const corp = rows.filter((r) => r.membershipClass === "CORPORATE");
  const assoc = rows.filter((r) => r.membershipClass === "ASSOCIATE");

  function Table({ title, data }: { title: string; data: typeof rows }) {
    return (
      <div>
        <h2 className="mb-4 font-display text-3xl">{title}</h2>
        <div className="overflow-x-auto border border-line">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-mist text-xs text-muted">
              <tr>
                <th className="px-4 py-3">Sr.</th>
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Representative</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.id} className="border-t border-line">
                  <td className="px-4 py-3">{row.sr}</td>
                  <td className="px-4 py-3">{row.companyName}</td>
                  <td className="px-4 py-3 text-muted">{row.representative}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHero title="Voters List" subtitle="Final list of votes — Corporate and Associate class." eyebrow="Election" />
      <section className="container-page grid gap-10 py-16 md:py-24">
        <Table title="Corporate Class" data={corp} />
        <Table title="Associate Class" data={assoc} />
      </section>
    </>
  );
}

export default function VotersPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading voters" />}>
      <VotersBody />
    </Suspense>
  );
}
