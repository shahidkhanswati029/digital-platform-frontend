import { CmsRoute } from "@/modules/association/CmsRoute";
export const metadata = { title: "Other Projects" };
export default function ProjectsPage() {
  return <CmsRoute slug="other-projects" eyebrow="Association" />;
}
