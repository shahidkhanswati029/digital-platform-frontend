"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { SiteHeader } from "@/shared/layout/SiteHeader";
import { api } from "@/shared/api/client";

/** Public marketing shell — skipped on /admin and /member portals. */
export function AppChrome({
  children,
  footer,
}: {
  children: ReactNode;
  footer?: ReactNode;
}) {
  const pathname = usePathname();
  const [announcement, setAnnouncement] = useState("");
  useEffect(() => {
    api
      .meta()
      .then((meta) => {
        if (meta.announcementEnabled && meta.announcement) setAnnouncement(meta.announcement);
      })
      .catch(() => undefined);
  }, []);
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
      {announcement ? (
        <div className="bg-brass px-4 py-2 text-center text-xs tracking-wide text-brand-ink">{announcement}</div>
      ) : null}
      <main className="flex-1">{children}</main>
      {footer}
    </>
  );
}
