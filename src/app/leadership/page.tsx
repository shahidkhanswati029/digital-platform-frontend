import Link from "next/link";
import { PageHero } from "@/shared/layout/PageHero";
import { Reveal, Stagger, StaggerItem } from "@/shared/motion/Reveal";

const sections = [
  {
    href: "/leadership/secretariat",
    title: "Secretariat",
    text: "North office in Sialkot and South & Central office in Karachi.",
  },
  {
    href: "/leadership/officials/SEC_CENTRAL",
    title: "Central Secretariat",
    text: "Secretary General and central office staff in Karachi.",
  },
  {
    href: "/leadership/officials/SEC_NORTH",
    title: "Northern Zone Secretariat",
    text: "Northern Zone secretariat at BASF Building, Sialkot.",
  },
  {
    href: "/leadership/officials/SEC_SOUTH",
    title: "Southern Zone Secretariat",
    text: "Southern Zone secretariat in Karachi.",
  },
  {
    href: "/leadership/office-bearers",
    title: "Office Bearers",
    text: "Chairman and principal officers of the association.",
  },
  {
    href: "/leadership/executive-members",
    title: "Executive Members",
    text: "The fixed 22-seat executive body of the association.",
  },
  {
    href: "/leadership/executive-committee",
    title: "Executive Committee",
    text: "Working committee guiding association priorities.",
  },
  {
    href: "/leadership/officials/CHAIRMEN",
    title: "Chairmen",
    text: "Current chairman of the association.",
  },
  {
    href: "/leadership/officials/FORMER_CHAIRMEN",
    title: "Former Chairmen",
    text: "Past chairmen of the association.",
  },
  {
    href: "/leadership/officials/FOUNDERS",
    title: "Founder Members",
    text: "Founding members of the trade body.",
  },
  {
    href: "/leadership/officials/OB_CENTRAL",
    title: "Central 2026-2028",
    text: "Central office bearers for the current term.",
  },
  {
    href: "/leadership/officials/OB_NORTH",
    title: "Northern Zone 2026-2028",
    text: "Northern Zone office bearers.",
  },
  {
    href: "/leadership/officials/OB_SOUTH",
    title: "Southern Zone 2026-2028",
    text: "Southern Zone office bearers.",
  },
  {
    href: "/leadership/officials/EC_CENTRAL",
    title: "Central Executive Committee",
    text: "Central executive committee for 2026-2028.",
  },
  {
    href: "/leadership/officials/EC_NORTH",
    title: "Northern Executive Committee",
    text: "Northern Zone executive committee for 2026-2028.",
  },
  {
    href: "/leadership/officials/EC_SOUTH",
    title: "Southern Executive Committee",
    text: "Southern Zone executive committee for 2026-2028.",
  },
  {
    href: "/leadership/officials/SC_CENTRAL",
    title: "Central Sub-Committees",
    text: "Central sub-committees for 2026-2028.",
  },
  {
    href: "/leadership/officials/SC_NORTH",
    title: "Northern Sub-Committees",
    text: "Northern Zone sub-committees for 2026-2028.",
  },
  {
    href: "/leadership/officials/SC_SOUTH",
    title: "Southern Sub-Committees",
    text: "Southern Zone sub-committees for 2026-2028.",
  },
];

export const metadata = {
  title: "Leadership",
};

export default function LeadershipIndexPage() {
  return (
    <>
      <PageHero
        title="Leadership"
        subtitle="Secretariat, office bearers, zonal committees, chairmen and the 22-seat executive body."
        eyebrow="Governance"
      />
      <section className="container-page py-16 md:py-24">
        <Stagger className="grid gap-4 md:grid-cols-2">
          {sections.map((item) => (
            <StaggerItem key={item.href}>
              <Link
                href={item.href}
                className="group block border border-line bg-paper p-8 transition duration-500 hover:-translate-y-1 hover:border-brass/40"
              >
                <Reveal>
                  <h2 className="font-display text-3xl text-ink">{item.title}</h2>
                  <p className="mt-3 text-sm text-muted">{item.text}</p>
                  <p className="mt-6 text-sm text-brass transition group-hover:translate-x-1">
                    Open directory →
                  </p>
                </Reveal>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>
    </>
  );
}
