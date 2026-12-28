import { CmsRoute } from "@/modules/association/CmsRoute";
export const metadata = { title: "By Laws" };
export default function BylawsPage() {
  return <CmsRoute slug="bylaws" eyebrow="Association" />;
}
