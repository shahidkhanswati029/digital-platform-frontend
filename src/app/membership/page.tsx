import Link from "next/link";
import { PageHero } from "@/shared/layout/PageHero";
import { Stagger, StaggerItem } from "@/shared/motion/Reveal";

const items = [
  { href: "/membership/new", title: "New Membership", text: "Eligibility, documents and how to apply." },
  { href: "/membership/classes", title: "Membership Classes", text: "Corporate Class and Associate Class." },
  { href: "/membership/corporate", title: "Corporate Class", text: "Turnover criteria and published fees." },
  { href: "/membership/associate", title: "Associate Class", text: "Fees and eligibility for associate members." },
  { href: "/membership/fees", title: "Membership Fee", text: "Admission, annual and renewal rates." },
  { href: "/membership/renewal", title: "Renewal", text: "Annual fee procedure for both classes." },
  { href: "/directory", title: "Member Directory", text: "Northern and Southern zone member lists." },
  { href: "/apply", title: "Apply online", text: "Existing digital application — unchanged." },
];

export const metadata = { title: "Memberships" };

export default function MembershipHubPage() {
  return (
    <>
      <PageHero
        title="Memberships"
        subtitle="New membership, classes, fees, renewal and the public members directory."
        eyebrow="Members"
      />
      <section className="container-page py-16 md:py-24">
        <Stagger className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <StaggerItem key={item.href}>
              <Link
                href={item.href}
                className="group block border border-line bg-paper p-8 transition hover:-translate-y-1 hover:border-brass/40"
              >
                <h2 className="font-display text-3xl text-ink">{item.title}</h2>
                <p className="mt-3 text-sm text-muted">{item.text}</p>
                <p className="mt-6 text-sm text-brass">Open →</p>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>
    </>
  );
}
