import { CmsRoute } from "@/modules/association/CmsRoute";
export const metadata = { title: "New Membership" };
export default function Page() {
  return <CmsRoute slug="new-membership" eyebrow="Membership" />;
}
