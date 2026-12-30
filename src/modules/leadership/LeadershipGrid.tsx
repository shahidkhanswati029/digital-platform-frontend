"use client";

import { Reveal, Stagger, StaggerItem } from "@/shared/motion/Reveal";
import { SiteImage } from "@/shared/ui/SiteImage";

type Person = {
  id: string;
  title?: string;
  name: string;
  designation?: string;
  roleInCommittee?: string;
  bio?: string;
  seatNumber?: number;
  category?: string;
  photoUrl?: string | null;
};

export function LeadershipGrid({
  people,
  emptyLabel = "Profiles will appear here.",
}: {
  people: Person[];
  emptyLabel?: string;
}) {
  if (!people.length) {
    return <p className="text-muted">{emptyLabel}</p>;
  }

  return (
    <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {people.map((person, i) => (
        <StaggerItem key={person.id || String(i)}>
          <article className="group overflow-hidden border border-line bg-paper transition duration-500 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(12,11,10,0.08)]">
            <div className="relative flex h-40 items-center justify-center overflow-hidden bg-charcoal">
              {person.photoUrl ? (
                <SiteImage src={person.photoUrl} alt={person.name} fill className="object-cover" sizes="240px" />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-leather text-sm text-brass-soft transition duration-500 group-hover:scale-110">
                  {(person.name || "?").slice(0, 1)}
                </div>
              )}
            </div>
            <div className="p-5">
              <h3 className="text-base font-semibold text-ink">{person.name}</h3>
              <p className="mt-1 text-sm text-brass">
                {person.title || person.designation || person.roleInCommittee || person.category}
              </p>
              {person.seatNumber ? (
                <p className="mt-2 text-xs text-muted">Seat {person.seatNumber}</p>
              ) : null}
              {person.bio ? <p className="mt-3 text-sm text-muted line-clamp-3">{person.bio}</p> : null}
            </div>
          </article>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

export function LeadershipPageBody({
  title,
  subtitle,
  people,
}: {
  title: string;
  subtitle: string;
  people: Person[];
}) {
  return (
    <section className="container-page py-16 md:py-24">
      <Reveal className="mb-10 md:hidden">
        <h2 className="font-display text-3xl">{title}</h2>
        <p className="mt-2 text-sm text-muted">{subtitle}</p>
      </Reveal>
      <LeadershipGrid people={people} />
    </section>
  );
}
