import Link from "next/link";
import { getPublicMeta, getPublicOffices } from "@/shared/api/public-data";
import { BrandLogo } from "@/shared/layout/BrandLogo";
import { SocialLinks } from "@/shared/layout/SocialLinks";
import { displayOfficeRegionLabel } from "@/shared/regions";

export async function SiteFooter() {
  let brand = "Leather Garments Association";
  let shortName = "LGA";
  let strapline = "Secretariat · Membership · Technical Assistance · Public API";
  let offices: Array<{
    city: string;
    regionLabel: string;
    addressLine1: string;
    addressLine2?: string;
    phone: string;
    email: string;
    mapUrl?: string;
  }> = [];

  try {
    const [meta, officeList] = await Promise.all([getPublicMeta(), getPublicOffices()]);
    brand = meta.brand;
    shortName = meta.shortName;
    strapline = meta.footerStrapline || strapline;
    offices = officeList;
  } catch {
    // Keep defaults if API is briefly unavailable
  }

  return (
    <footer className="bg-brand-ink text-brand-paper">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <BrandLogo imgClassName="h-11 w-auto max-w-[260px] object-contain" />
          <p className="sr-only">{brand}</p>
          <p className="mt-3 text-sm text-white/55">
            {offices.map((o) => o.city).join(" · ") || "Pakistan"}
          </p>
          <p className="mt-6 text-xs tracking-wide text-brass-soft">
            {strapline}
          </p>
          <SocialLinks
            className="mt-5"
            showLabels
            linkClassName="inline-flex items-center gap-2 text-sm text-brand-paper/80 hover:text-brass-soft"
          />
        </div>
        <div className="space-y-3 text-sm text-brand-paper/80">
          <p className="text-xs tracking-[0.2em] text-brass">EXPLORE</p>
          <Link href="/about" className="block hover:text-brass-soft">
            About us
          </Link>
          <Link href="/leadership" className="block hover:text-brass-soft">
            Leadership
          </Link>
          <Link href="/directory" className="block hover:text-brass-soft">
            Member directory
          </Link>
          <Link href="/services" className="block hover:text-brass-soft">
            Services
          </Link>
          <Link href="/rd" className="block hover:text-brass-soft">
            R&D Cell
          </Link>
          <Link href="/events" className="block hover:text-brass-soft">
            Events
          </Link>
          <Link href="/contact" className="block hover:text-brass-soft">
            Contact us
          </Link>
          <Link href="/apply" className="block hover:text-brass-soft">
            Apply for membership
          </Link>
        </div>
        <div className="space-y-3 text-sm text-brand-paper/80">
          <p className="text-xs tracking-[0.2em] text-brass">OFFICES</p>
          {offices.length ? (
            offices.map((office) => (
              <div key={office.city}>
                <p>
                  {displayOfficeRegionLabel(office.city, office.regionLabel) || office.city} — {office.addressLine1}
                </p>
                {office.addressLine2 ? <p>{office.addressLine2}</p> : null}
                {office.phone ? <p>{office.phone}</p> : null}
                {office.email ? <p>{office.email}</p> : null}
                {office.mapUrl ? (
                  <a href={office.mapUrl} target="_blank" rel="noreferrer" className="text-brass-soft hover:text-brass">
                    View on map
                  </a>
                ) : null}
              </div>
            ))
          ) : (
            <p>Office details load from the association database.</p>
          )}
          <Link href="/offices" className="inline-block text-brass-soft hover:text-brass">
            View offices →
          </Link>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-white/45 sm:flex-row sm:justify-between">
          <span>© {shortName} Platform</span>
          <span>Built for Pakistan’s leather garments community</span>
        </div>
      </div>
    </footer>
  );
}
