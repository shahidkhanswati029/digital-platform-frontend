import Link from "next/link";
import { PageHero } from "@/shared/layout/PageHero";
import { Reveal, Stagger, StaggerItem } from "@/shared/motion/Reveal";
import { getPublicMeta } from "@/shared/api/public-data";
import { hubCards, pageChrome } from "@/shared/site/chrome";

export const metadata = {
  title: "Leadership",
};

export default async function LeadershipIndexPage() {
  const meta = await getPublicMeta();
  const chrome = pageChrome(meta, "leadership");
  const cards = hubCards(meta, "leadership");
  return (
    <>
      <PageHero title={chrome.title} subtitle={chrome.subtitle} eyebrow={chrome.eyebrow} />
      <section className="container-page py-16 md:py-24">
        <Stagger className="grid gap-4 md:grid-cols-2">
          {cards.map((item) => (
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
