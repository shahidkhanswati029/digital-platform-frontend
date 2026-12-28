"use client";

import { useRouter } from "next/navigation";
import { Stagger, StaggerItem } from "@/shared/motion/Reveal";
import { ButtonLink } from "@/shared/ui/ButtonLink";
import { Pagination, scrollPaginatedView, type PaginationMeta } from "@/shared/ui/Pagination";

type EventCard = {
  id: string;
  title: string;
  description: string;
  location: string;
  mode: string;
  startsAt: string;
};

type EventsResult = {
  data: EventCard[];
  meta?: PaginationMeta;
};

function formatWhen(iso: string) {
  return new Intl.DateTimeFormat("en-PK", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Karachi",
  }).format(new Date(iso));
}

export function EventsCatalog({
  page,
  initial,
}: {
  page: number;
  initial: EventsResult;
}) {
  const router = useRouter();
  const events = initial.data;
  const meta = initial.meta;

  function goToPage(next: number) {
    router.push(next <= 1 ? "/events" : `/events?page=${next}`);
    scrollPaginatedView();
  }

  if (events.length === 0) {
    return <p className="text-sm text-muted">No upcoming events published yet.</p>;
  }

  return (
    <>
      <Stagger key={page} immediate className="space-y-4">
        {events.map((event) => (
          <StaggerItem key={event.id}>
            <article className="flex flex-col gap-6 border border-line bg-paper p-6 transition duration-500 hover:-translate-y-0.5 hover:border-brass/40 md:flex-row md:items-center md:justify-between md:p-8">
              <div className="border-l-2 border-brass pl-5">
                <p className="text-xs tracking-[0.18em] text-brass">
                  {formatWhen(event.startsAt)} · {event.location}
                </p>
                <h2 className="mt-2 font-display text-3xl text-ink">{event.title}</h2>
                <p className="mt-2 max-w-2xl text-sm text-muted">
                  {event.description} · {event.mode} · Asia/Karachi
                </p>
              </div>
              <ButtonLink href="/apply" variant="ghost" className="shrink-0">
                Membership required
              </ButtonLink>
            </article>
          </StaggerItem>
        ))}
      </Stagger>
      {meta ? <Pagination meta={meta} onPageChange={goToPage} /> : null}
    </>
  );
}
