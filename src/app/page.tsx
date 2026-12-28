import { Suspense } from "react";
import { LandingView } from "@/modules/home/LandingView";
import { getHome } from "@/modules/home/data";
import { PageLoader } from "@/shared/feedback";

async function HomeContent() {
  const data = await getHome();
  return <LandingView data={data} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<PageLoader label="Loading home" />}>
      <HomeContent />
    </Suspense>
  );
}
