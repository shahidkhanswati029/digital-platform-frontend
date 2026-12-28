import { Suspense } from "react";
import Link from "next/link";
import { PageHero } from "@/shared/layout/PageHero";
import { PageLoader } from "@/shared/feedback";
import { getPublicElection } from "@/shared/api/public-data";

export const metadata = { title: "Election 2026-28" };

async function ElectionBody() {
  const notice = await getPublicElection();
  return (
    <>
      <PageHero
        title={notice?.title || "Election 2026-28"}
        subtitle="Announcement of election and voters list."
        eyebrow="Election"
      />
      <section className="container-page py-16 md:py-24">
        <p className="max-w-3xl whitespace-pre-line text-sm leading-relaxed text-muted md:text-base">
          {notice?.body}
        </p>
        <Link href="/election/voters" className="mt-8 inline-block text-sm text-brass">
          View voters list →
        </Link>
      </section>
    </>
  );
}

export default function ElectionPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading election" />}>
      <ElectionBody />
    </Suspense>
  );
}
