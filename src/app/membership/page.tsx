import Link from "next/link";
import { PageHero } from "@/shared/layout/PageHero";
import { Stagger, StaggerItem } from "@/shared/motion/Reveal";
import { getPublicMeta } from "@/shared/api/public-data";
import { hubCards, pageChrome } from "@/shared/site/chrome";

export const metadata = { title: "Memberships" };

export default async function MembershipHubPage() {
  const meta = await getPublicMeta();
  const chrome = pageChrome(meta, "membership");
  const items = hubCards(meta, "membership");
  return (
    <>
      <PageHero title={chrome.title} subtitle={chrome.subtitle} eyebrow={chrome.eyebrow} />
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
