"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { SiteHeader } from "@/shared/layout/SiteHeader";

/** Public marketing shell — skipped on /admin and /member portals. */
export function AppChrome({
  children,
  footer,
}: {
  children: ReactNode;
  footer?: ReactNode;
}) {
  const pathname = usePathname();
  const isPortal =
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/member" ||
    pathname.startsWith("/member/");

  if (isPortal) {
    return <>{children}</>;
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      {footer}
    </>
  );
}
