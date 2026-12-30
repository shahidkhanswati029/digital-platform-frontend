import { Suspense } from "react";
import { PageHero } from "@/shared/layout/PageHero";
import { PageLoader } from "@/shared/feedback";
import { getPublicBulletin, getPublicMeta } from "@/shared/api/public-data";
import { pageChrome } from "@/shared/site/chrome";

export const metadata = { title: "Monthly Bulletin" };

async function BulletinBody() {
  const [rows, meta] = await Promise.all([getPublicBulletin(), getPublicMeta()]);
  const chrome = pageChrome(meta, "bulletin");
  return (
    <>
      <PageHero title={chrome.title} subtitle={chrome.subtitle} eyebrow={chrome.eyebrow} />
      <section className="container-page space-y-4 py-16 md:py-24">
        {rows.map((row) => (
          <article key={row.id} className="border border-line bg-paper p-6">
            <p className="text-xs text-brass">
              {row.month}/{row.year}
            </p>
            <h2 className="mt-2 font-display text-3xl text-ink">{row.title}</h2>
            <p className="mt-3 text-sm text-muted">{row.summary}</p>
            {row.fileUrl ? (
              <a href={row.fileUrl} target="_blank" rel="noreferrer" className="mt-4 inline-block text-sm text-brass hover:underline">
                Download bulletin
              </a>
            ) : null}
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
