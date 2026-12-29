"use client";

import { useEffect } from "react";
import { PageHero } from "@/shared/layout/PageHero";
import { LoadingButton } from "@/shared/feedback";
import { userFacingError } from "@/shared/api/request";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <PageHero
        eyebrow="Something went wrong"
        title="This page could not be loaded"
        subtitle={userFacingError(error, "Please try again. If the problem continues, contact the secretariat.")}
      />
      <section className="container-page py-16 md:py-24">
        <div className="mx-auto max-w-xl border border-line bg-paper p-8 text-center">
          <p className="text-sm text-muted">
            The rest of the site is still available. You can retry this page or return home.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <LoadingButton type="button" onClick={reset}>
              Try again
            </LoadingButton>
            <a
              href="/"
              className="inline-flex rounded-[2px] border border-line px-6 py-3 text-sm text-ink hover:border-brass/40"
            >
              Back to home
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
