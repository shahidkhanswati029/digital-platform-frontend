import Link from "next/link";
import { PageHero } from "@/shared/layout/PageHero";
import { Stagger, StaggerItem } from "@/shared/motion/Reveal";

const items = [
  { href: "/rd/fairs", title: "Trade Fair and Exhibitions", text: "International and local fairs with member pavilions." },
  { href: "/rd/seminars", title: "Work Seminars", text: "Member meetings and works seminars." },
  { href: "/rd/exports", title: "Export Statistics", text: "PBS leather commodities, July–May provisional figures." },
  { href: "/rd/embassies", title: "Foreign Embassies in Pakistan", text: "Missions commonly engaged by exporters." },
  { href: "/rd/counselors", title: "Pakistan Commercial Counsellors Abroad", text: "Trade posts supporting member exporters." },
];

export const metadata = { title: "R&D Cell" };

export default function RdHubPage() {
  return (
    <>
      <PageHero title="R&D Cell" subtitle="Fairs, seminars, export statistics and trade contacts." eyebrow="Research" />
      <section className="container-page py-16 md:py-24">
        <Stagger className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <StaggerItem key={item.href}>
              <Link href={item.href} className="group block border border-line bg-paper p-8 hover:border-brass/40">
                <h2 className="font-display text-3xl">{item.title}</h2>
                <p className="mt-3 text-sm text-muted">{item.text}</p>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>
    </>
  );
}
