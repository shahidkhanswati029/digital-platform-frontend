import { Suspense } from "react";
import { PageHero } from "@/shared/layout/PageHero";
import { PageLoader } from "@/shared/feedback";
import { getPublicExportStats } from "@/shared/api/public-data";

export const metadata = { title: "Export Statistics" };

async function ExportsBody() {
  const rows = await getPublicExportStats();
  const period = rows[0]?.periodLabel || "";
  return (
    <>
      <PageHero title="Export Statistics" subtitle={period} eyebrow="R&D Cell" />
      <section className="container-page py-16 md:py-24">
        <div className="overflow-x-auto border border-line">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-mist text-xs text-muted">
              <tr>
                <th className="px-3 py-3">Commodity</th>
                <th className="px-3 py-3">Unit</th>
                <th className="px-3 py-3">Qty prev</th>
                <th className="px-3 py-3">Value prev</th>
                <th className="px-3 py-3">Qty curr</th>
                <th className="px-3 py-3">Value curr</th>
                <th className="px-3 py-3">% Qty</th>
                <th className="px-3 py-3">% Value</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-line">
                  <td className="px-3 py-3 font-medium">{row.commodity}</td>
                  <td className="px-3 py-3 text-muted">{row.unit}</td>
                  <td className="px-3 py-3">{row.qtyPrev}</td>
                  <td className="px-3 py-3">{row.valuePrev}</td>
                  <td className="px-3 py-3">{row.qtyCurr}</td>
                  <td className="px-3 py-3">{row.valueCurr}</td>
                  <td className="px-3 py-3">{row.qtyChange}</td>
                  <td className="px-3 py-3">{row.valueChange}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-muted">Source: Pakistan Bureau of Statistics. Figures are provisional.</p>
      </section>
    </>
  );
}

export default function ExportsPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading statistics" />}>
      <ExportsBody />
    </Suspense>
  );
}
