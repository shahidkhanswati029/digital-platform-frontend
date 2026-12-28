import { Suspense } from "react";
import { PageHero } from "@/shared/layout/PageHero";
import { LeadershipPageBody } from "@/modules/leadership/LeadershipGrid";
import { PageLoader } from "@/shared/feedback";
import { getLeadership } from "@/modules/leadership/data";

export const metadata = { title: "Secretariat" };

async function SecretariatBody() {
  const data = await getLeadership();
  return (
    <>
      <PageHero
        title="Secretariat"
        subtitle="North & Central office in Sialkot and South office in Karachi."
      />
      <LeadershipPageBody
        title="Secretariat"
        subtitle="Public-facing secretariat staff"
        people={data.secretariat as never[]}
      />
    </>
  );
}

export default function SecretariatPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading secretariat" />}>
      <SecretariatBody />
    </Suspense>
  );
}
