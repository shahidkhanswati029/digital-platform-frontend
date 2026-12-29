import Link from "next/link";
import { PageHero } from "@/shared/layout/PageHero";

export default function NotFound() {
  return (
    <>
      <PageHero
        eyebrow="404"
        title="Page not found"
        subtitle="This address is not part of the association site. Use the links below to continue."
      />
      <section className="container-page py-16 md:py-24">
        <div className="mx-auto max-w-xl border border-line bg-paper p-8 text-center">
          <p className="text-sm text-muted">
            The page may have moved, or the link may be incomplete. You can return home or open a main section.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="brass-gradient inline-flex rounded-[2px] px-6 py-3 text-sm font-semibold text-brand-ink"
            >
              Back to home
            </Link>
            <Link
              href="/directory"
              className="inline-flex rounded-[2px] border border-line px-6 py-3 text-sm text-ink hover:border-brass/40"
            >
              Member directory
            </Link>
            <Link
              href="/contact"
              className="inline-flex rounded-[2px] border border-line px-6 py-3 text-sm text-ink hover:border-brass/40"
            >
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
