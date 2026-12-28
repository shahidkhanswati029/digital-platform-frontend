"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Stagger, StaggerItem } from "@/shared/motion/Reveal";
import { Pagination, scrollPaginatedView, type PaginationMeta } from "@/shared/ui/Pagination";

type ServiceCard = {
  id: string;
  slug: string;
  title: string;
  summary: string;
};

type ServicesResult = {
  data: ServiceCard[];
  meta?: PaginationMeta;
};

export function ServicesCatalog({
  page,
  initial,
}: {
  page: number;
  initial: ServicesResult;
}) {
  const router = useRouter();
  const services = initial.data;
  const meta = initial.meta;

  function goToPage(next: number) {
    router.push(next <= 1 ? "/services" : `/services?page=${next}`);
    scrollPaginatedView();
  }

  return (
    <>
      <Stagger key={page} immediate className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <StaggerItem key={service.id}>
            <Link
              href={`/services/${service.slug}`}
              className="group flex h-full flex-col border border-line bg-paper p-8 transition duration-500 hover:-translate-y-1 hover:border-brass/40"
            >
              <h2 className="font-display text-3xl text-ink">{service.title}</h2>
              <p className="mt-4 flex-1 text-sm text-muted">{service.summary}</p>
              <p className="mt-8 text-sm text-brass transition group-hover:translate-x-1">
                Open detail →
              </p>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
      {meta ? <Pagination meta={meta} onPageChange={goToPage} /> : null}
    </>
  );
}
