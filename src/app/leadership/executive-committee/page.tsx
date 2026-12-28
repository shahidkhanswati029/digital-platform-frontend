import { Suspense } from "react";
import { PageHero } from "@/shared/layout/PageHero";
import { LeadershipPageBody } from "@/modules/leadership/LeadershipGrid";
import { PageLoader } from "@/shared/feedback";
import { getLeadership } from "@/modules/leadership/data";

export const metadata = { title: "Executive Committee" };

async function ExecutiveCommitteeBody() {
  const data = await getLeadership();
  return (
    <>
      <PageHero
        title="Executive Committee"
        subtitle="Working committee of the association — may overlap with executive seats."
      />
      <LeadershipPageBody
        title="Executive Committee"
        subtitle="Committee roster"
        people={data.executiveCommittee as never[]}
      />
    </>
  );
}

export default function ExecutiveCommitteePage() {
  return (
    <Suspense fallback={<PageLoader label="Loading executive committee" />}>
      <ExecutiveCommitteeBody />
    </Suspense>
  );
}
