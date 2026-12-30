import { notFound } from "next/navigation";
import { PageHero } from "@/shared/layout/PageHero";
import { Reveal } from "@/shared/motion/Reveal";
import { getPublicPage } from "@/shared/api/public-data";
import { SiteImage } from "@/shared/ui/SiteImage";

export async function CmsArticle({
  slug,
  eyebrow,
}: {
  slug: string;
  eyebrow: string;
}) {
  const page = await getPublicPage(slug);
  if (!page) notFound();

  const blocks = page.body.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);

  return (
    <>
      <PageHero title={page.title} subtitle={page.summary} eyebrow={eyebrow} />
      <section className="container-page py-16 md:py-24">
        {page.imageUrl ? (
          <div className="relative mb-10 aspect-[16/7] overflow-hidden border border-line">
            <SiteImage src={page.imageUrl} alt={page.title} fill className="object-cover" sizes="100vw" />
          </div>
        ) : null}
        <Reveal className="max-w-3xl space-y-5">
          {blocks.map((block) => (
            <p key={block.slice(0, 48)} className="whitespace-pre-line text-sm leading-relaxed text-muted md:text-base">
              {block}
            </p>
          ))}
        </Reveal>
      </section>
    </>
  );
}
