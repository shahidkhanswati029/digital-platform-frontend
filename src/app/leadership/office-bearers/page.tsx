import { Suspense } from "react";
import { PageHero } from "@/shared/layout/PageHero";
import { LeadershipPageBody } from "@/modules/leadership/LeadershipGrid";
import { PageLoader } from "@/shared/feedback";
import { getLeadership } from "@/modules/leadership/data";

export const metadata = { title: "Office Bearers" };

async function OfficeBearersBody() {
  const data = await getLeadership();
  return (
    <>
      <PageHero
        title="Office Bearers"
        subtitle="Chairman, vice chairmen and principal officers. Zonal office bearers are listed under Leadership."
      />
      <LeadershipPageBody
        title="Office Bearers"
        subtitle="Principal officers"
        people={data.officeBearers as never[]}
      />
    </>
  );
}

export default function OfficeBearersPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading office bearers" />}>
      <OfficeBearersBody />
    </Suspense>
  );
}
