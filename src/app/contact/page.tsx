import { Suspense } from "react";
import { PageHero } from "@/shared/layout/PageHero";
import { PageLoader } from "@/shared/feedback";
import { getPublicMeta, getPublicOffices } from "@/shared/api/public-data";
import { ContactForm } from "@/modules/association/ContactForm";
import { SocialLinks } from "@/shared/layout/SocialLinks";
import { displayOfficeRegionLabel, OFFICIAL_OFFICE_CONTACTS } from "@/shared/regions";
import { pageChrome } from "@/shared/site/chrome";

export const metadata = { title: "Contact us" };

async function ContactBody() {
  const [offices, meta] = await Promise.all([getPublicOffices(), getPublicMeta()]);
  const chrome = pageChrome(meta, "contact");
  return (
    <>
      <PageHero title={chrome.title} subtitle={chrome.subtitle} eyebrow={chrome.eyebrow} />
      <section className="container-page grid gap-10 py-16 md:grid-cols-2 md:py-24">
        <div className="space-y-6">
          {offices.map((office) => {
            const official = OFFICIAL_OFFICE_CONTACTS[office.city];
            return (
              <article key={office.id} className="border border-line bg-paper p-6">
                <p className="text-xs tracking-[0.18em] text-brass">{displayOfficeRegionLabel(office.city, office.regionLabel)}</p>
                <h2 className="mt-2 font-display text-3xl text-ink">{office.city}</h2>
                {office.contactPerson || official?.contact ? (
                  <p className="mt-3 text-sm text-ink">{office.contactPerson || official?.contact}</p>
                ) : null}
                <p className="mt-2 text-sm text-muted">{office.addressLine1}</p>
                {office.addressLine2 ? <p className="text-sm text-muted">{office.addressLine2}</p> : null}
                <p className="mt-2 text-sm text-ink">{office.phone}</p>
                {office.fax || (official?.fax && !String(office.addressLine2 || "").includes(official.fax)) ? (
                  <p className="text-sm text-muted">Fax: {office.fax || official?.fax}</p>
                ) : null}
                <p className="text-sm text-muted">{office.email}</p>
                {office.mapUrl || official?.mapUrl ? (
                  <a
                    href={office.mapUrl || official?.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-block text-sm text-brass hover:underline"
                  >
                    View on map
                  </a>
                ) : null}
              </article>
            );
          })}
          <div className="border border-line bg-paper p-6">
            <p className="text-xs tracking-[0.18em] text-brass">Follow PLGMEA</p>
            <SocialLinks
              className="mt-4"
              showLabels
              linkClassName="inline-flex items-center gap-2 text-sm text-ink hover:text-brass"
            />
          </div>
        </div>
        <ContactForm />
      </section>
    </>
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading contact" />}>
      <ContactBody />
    </Suspense>
  );
}
