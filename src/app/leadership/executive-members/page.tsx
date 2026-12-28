import { Suspense } from "react";
import { PageHero } from "@/shared/layout/PageHero";
import { LeadershipPageBody } from "@/modules/leadership/LeadershipGrid";
import { PageLoader } from "@/shared/feedback";
import { getLeadership } from "@/modules/leadership/data";

export const metadata = { title: "Executive Members" };

async function ExecutiveMembersBody() {
  const data = await getLeadership();
  return (
    <>
      <PageHero
        title="Executive Members"
        subtitle="The 22-seat executive body — vacant seats remain visible until assigned."
      />
      <LeadershipPageBody
        title="Executive Members"
        subtitle="All 22 seats"
        people={data.executiveMembers as never[]}
      />
    </>
  );
}

export default function ExecutiveMembersPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading executive members" />}>
      <ExecutiveMembersBody />
    </Suspense>
  );
}
