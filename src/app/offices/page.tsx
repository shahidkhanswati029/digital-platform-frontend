import { Suspense } from "react";
import Image from "next/image";
import { PageHero } from "@/shared/layout/PageHero";
import { PageLoader } from "@/shared/feedback";
import { Reveal, Stagger, StaggerItem } from "@/shared/motion/Reveal";
import { getPublicOffices } from "@/shared/api/public-data";
import { displayOfficeRegionLabel } from "@/shared/regions";

export const metadata = { title: "Offices" };

async function OfficesBody() {
  const offices = await getPublicOffices();

  return (
    <>
      <PageHero
        title="Regional offices"
        subtitle="North operates from Sialkot. South & Central share Karachi."
        eyebrow="Presence"
      />
      <section className="container-page py-16 md:py-24">
        {offices.length === 0 ? (
          <p className="border border-line bg-paper p-8 text-center text-sm text-muted">
            Office details could not be loaded. The server may not be responding. Please try again shortly.
          </p>
        ) : (
        <Stagger className="grid gap-5 lg:grid-cols-2">
          {offices.map((office, i) => (
            <StaggerItem key={office.id}>
              <article className="relative min-h-[360px] overflow-hidden border border-line bg-brand-ink text-brand-paper">
                {i === 1 ? (
                  <Image
                    src="/images/section-offices.jpg"
                    alt={`${office.city} office`}
                    fill
                    className="object-cover opacity-45"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                ) : (
                  <Image
                    src="/images/section-leadership.jpg"
                    alt={`${office.city} office`}
                    fill
                    className="object-cover opacity-35"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                )}
                <div className="relative z-10 flex h-full min-h-[360px] flex-col justify-end p-8 md:p-10">
                  <Reveal>
                    <p className="text-xs tracking-[0.22em] text-brass">
                      {displayOfficeRegionLabel(office.city, office.regionLabel).toUpperCase()}
                    </p>
                    <h2 className="mt-3 font-display text-4xl">{office.city}</h2>
                    <p className="mt-3 text-sm text-mist/85">{office.addressLine1}</p>
                    {office.addressLine2 ? (
                      <p className="mt-1 text-sm text-mist/85">{office.addressLine2}</p>
                    ) : null}
                    <p className="mt-6 text-sm text-brass-soft">{office.phone}</p>
                    <p className="text-sm text-brass-soft">{office.email}</p>
                    {office.mapUrl ? (
                      <a
                        href={office.mapUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-block text-sm text-brass-soft underline"
                      >
                        View on map
                      </a>
                    ) : null}
                  </Reveal>
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
        )}
      </section>
    </>
  );
}

export default function OfficesPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading offices" />}>
      <OfficesBody />
    </Suspense>
  );
}
