import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/shared/layout/PageHero";
import { ButtonLink } from "@/shared/ui/ButtonLink";
import { Reveal } from "@/shared/motion/Reveal";
import { getPublicService } from "@/shared/api/public-data";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const service = await getPublicService(slug);
  return { title: service?.title || "Service" };
}

export default async function ServiceDetailPage({ params }: Props) {
  const { slug } = await params;
  const service = await getPublicService(slug);
  if (!service) notFound();

  return (
    <>
      <PageHero title={service.title} subtitle={service.summary} eyebrow="Service" />
      <section className="container-page py-16 md:py-24">
        <Reveal className="max-w-3xl">
          <p className="mt-0 text-base leading-relaxed text-muted md:text-lg">{service.body}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/apply">Apply for membership</ButtonLink>
            <ButtonLink href="/services" variant="ghost">
              All services
            </ButtonLink>
          </div>
          <p className="mt-8 text-sm text-muted">
            Technical assistance stages:{" "}
            <Link href="/services/technical-assistance" className="text-brass hover:underline">
              Developments → Prototyping → Production → Testing → Logistics
            </Link>
          </p>
        </Reveal>
      </section>
    </>
  );
}
