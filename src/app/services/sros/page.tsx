import { CmsRoute } from "@/modules/association/CmsRoute";
export const metadata = { title: "SROs" };
export default function Page() {
  return <CmsRoute slug="sros" eyebrow="Services" />;
}
