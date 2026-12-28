import { CmsRoute } from "@/modules/association/CmsRoute";
export const metadata = { title: "About us" };
export default function AboutPage() {
  return <CmsRoute slug="about" eyebrow="Association" />;
}
