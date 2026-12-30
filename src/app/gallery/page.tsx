import { Suspense } from "react";
import { PageHero } from "@/shared/layout/PageHero";
import { Stagger, StaggerItem } from "@/shared/motion/Reveal";
import { PageLoader } from "@/shared/feedback";
import { getPublicGallery, getPublicMeta } from "@/shared/api/public-data";
import { pageChrome } from "@/shared/site/chrome";
import { SiteImage } from "@/shared/ui/SiteImage";

export const metadata = { title: "Photo Gallery" };

async function GalleryBody() {
  const [items, meta] = await Promise.all([getPublicGallery(), getPublicMeta()]);
  const chrome = pageChrome(meta, "gallery");
  return (
    <>
      <PageHero title={chrome.title} subtitle={chrome.subtitle} eyebrow={chrome.eyebrow} />
      <section className="container-page py-16 md:py-24">
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <StaggerItem key={item.id}>
              <figure className="overflow-hidden border border-line bg-paper">
                <div className="relative aspect-[4/3]">
                  <SiteImage src={item.imageUrl} alt={item.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
                </div>
                <figcaption className="p-4">
                  <p className="text-xs tracking-wide text-brass">{item.album}</p>
                  <p className="mt-1 font-medium text-ink">{item.title}</p>
                  <p className="text-sm text-muted">{item.caption}</p>
                </figcaption>
              </figure>
            </StaggerItem>
          ))}
        </Stagger>
      </section>
    </>
  );
}

export default function GalleryPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading gallery" />}>
      <GalleryBody />
    </Suspense>
  );
}
