import type { Metadata } from "next";
import { MemberShell } from "@/modules/member/MemberShell";

export const metadata: Metadata = {
  title: {
    default: "Member Portal | LGA Digital",
    template: "%s | LGA Member",
  },
  robots: { index: false, follow: false },
};

export default function MemberLayout({ children }: { children: React.ReactNode }) {
  return <MemberShell>{children}</MemberShell>;
}
