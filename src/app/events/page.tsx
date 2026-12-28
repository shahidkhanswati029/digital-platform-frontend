import { Suspense } from "react";
import { PageHero } from "@/shared/layout/PageHero";
import { PageLoader } from "@/shared/feedback";
import { getPublicEvents } from "@/shared/api/public-data";
import { EventsCatalog } from "./EventsCatalog";

export const metadata = { title: "Events" };

type Props = { searchParams: Promise<{ page?: string }> };

async function EventsBody({ searchParams }: Props) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const initial = await getPublicEvents(page, 4);
  return <EventsCatalog key={page} page={page} initial={initial} />;
}

export default function EventsPage(props: Props) {
  return (
    <>
      <PageHero
        title="Upcoming events"
        subtitle="Announced on the portal and by email to all members."
        eyebrow="Calendar"
      />
      <section className="container-page py-16 md:py-24">
        <Suspense fallback={<PageLoader label="Loading events" />}>
          <EventsBody {...props} />
        </Suspense>
      </section>
    </>
  );
}
