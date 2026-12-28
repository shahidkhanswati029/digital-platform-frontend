import { Suspense } from "react";
import { PageHero } from "@/shared/layout/PageHero";
import { PageLoader } from "@/shared/feedback";
import { getPublicServices } from "@/shared/api/public-data";
import { ServicesCatalog } from "./ServicesCatalog";

export const metadata = { title: "Services" };

type Props = { searchParams: Promise<{ page?: string }> };

async function ServicesBody({ searchParams }: Props) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const initial = await getPublicServices(page, 9);
  return <ServicesCatalog key={page} page={page} initial={initial} />;
}

export default function ServicesPage(props: Props) {
  return (
    <>
      <PageHero
        title="Services"
        subtitle="Public overview — members see deeper detail inside the portal."
        eyebrow="What we offer"
      />
      <section className="container-page py-16 md:py-24">
        <Suspense fallback={<PageLoader label="Loading services" />}>
          <ServicesBody {...props} />
        </Suspense>
      </section>
    </>
  );
}
