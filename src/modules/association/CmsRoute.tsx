import { Suspense } from "react";
import { PageLoader } from "@/shared/feedback";
import { CmsArticle } from "./CmsArticle";

export function CmsRoute({ slug, eyebrow }: { slug: string; eyebrow: string }) {
  return (
    <Suspense fallback={<PageLoader label="Loading page" />}>
      <CmsArticle slug={slug} eyebrow={eyebrow} />
    </Suspense>
  );
}
