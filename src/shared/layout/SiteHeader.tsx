"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { authApi, type AuthUser } from "@/modules/auth/api";
import { isAdminRole } from "@/modules/admin/api";
import { defaultHomeForRole, isMemberPortalRole } from "@/modules/member/api";
import { BrandLogo } from "@/shared/layout/BrandLogo";
import { SocialLinks } from "@/shared/layout/SocialLinks";
import ThemeModeButton from "@/shared/theme/ThemeModeButton";

type NavItem = { href: string; label: string };
type NavGroup = { label: string; href?: string; items?: NavItem[] };

const groups: NavGroup[] = [
  { label: "Home", href: "/" },
  {
    label: "Association",
    items: [
      { href: "/about", label: "About us" },
      { href: "/about/bylaws", label: "By Laws" },
      { href: "/about/cfc", label: "CFC" },
      { href: "/about/projects", label: "Other Projects" },
      { href: "/about/plan", label: "Plan of Activities" },
      { href: "/minutes", label: "Minutes of Meeting" },
      { href: "/gallery", label: "Photo Gallery" },
      { href: "/contact", label: "Contact us" },
      { href: "/links", label: "Important Links" },
    ],
  },
  {
    label: "Leadership",
    href: "/leadership",
    items: [
      { href: "/leadership", label: "Leadership home" },
      { href: "/leadership/secretariat", label: "Secretariat" },
      { href: "/leadership/officials/SEC_CENTRAL", label: "Central Office" },
      { href: "/leadership/officials/SEC_NORTH", label: "Northern Zone Secretariat" },
      { href: "/leadership/officials/SEC_SOUTH", label: "Southern Zone Secretariat" },
      { href: "/leadership/office-bearers", label: "Office Bearers" },
      { href: "/leadership/executive-members", label: "Executive Members" },
      { href: "/leadership/executive-committee", label: "Executive Committee" },
      { href: "/leadership/officials/CHAIRMEN", label: "Chairmen" },
      { href: "/leadership/officials/FORMER_CHAIRMEN", label: "Former Chairmen" },
      { href: "/leadership/officials/FOUNDERS", label: "Founder Members" },
      { href: "/leadership/officials/OB_CENTRAL", label: "Central 2026-2028" },
      { href: "/leadership/officials/OB_NORTH", label: "Northern Zone 2026-2028" },
      { href: "/leadership/officials/OB_SOUTH", label: "Southern Zone 2026-2028" },
      { href: "/leadership/officials/EC_CENTRAL", label: "Central Executive Committee" },
      { href: "/leadership/officials/EC_NORTH", label: "Northern Executive Committee" },
      { href: "/leadership/officials/EC_SOUTH", label: "Southern Executive Committee" },
      { href: "/leadership/officials/SC_CENTRAL", label: "Central Sub-Committees" },
      { href: "/leadership/officials/SC_NORTH", label: "Northern Sub-Committees" },
      { href: "/leadership/officials/SC_SOUTH", label: "Southern Sub-Committees" },
      { href: "/offices", label: "Offices" },
    ],
  },
  {
    label: "Membership",
    href: "/membership",
    items: [
      { href: "/membership/new", label: "New Membership" },
      { href: "/membership/classes", label: "Membership Classes" },
      { href: "/membership/fees", label: "Membership Fee" },
      { href: "/membership/renewal", label: "Renewal" },
      { href: "/directory", label: "Member Directory" },
      { href: "/apply", label: "Apply" },
    ],
  },
  {
    label: "Services",
    href: "/services",
    items: [
      { href: "/services", label: "All services" },
      { href: "/services/visa", label: "Visa Recommendatory Letter" },
      { href: "/services/sros", label: "SROs" },
      { href: "/services/advertising", label: "Advertisement Tariff" },
      { href: "/services/euro-rail", label: "Euro Rail" },
      { href: "/services/miscellaneous", label: "Miscellaneous" },
      { href: "/bulletin", label: "Monthly Bulletin" },
      { href: "/events", label: "Events" },
    ],
  },
  {
    label: "R&D",
    href: "/rd",
    items: [
      { href: "/rd/fairs", label: "Trade Fairs" },
      { href: "/rd/seminars", label: "Work Seminars" },
      { href: "/rd/exports", label: "Export Statistics" },
      { href: "/rd/embassies", label: "Foreign Embassies" },
      { href: "/rd/counselors", label: "Commercial Counsellors" },
    ],
  },
  {
    label: "Buyer",
    items: [
      { href: "/buyer/inquiry", label: "Submit Inquiry" },
      { href: "/buyer/trade-fair", label: "Submit Trade Fair" },
    ],
  },
  { label: "Election", href: "/election" },
  { label: "Search", href: "/search" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [menu, setMenu] = useState<string | null>(null);
  const closeTimer = useRef<number | null>(null);

  const clearCloseTimer = () => {
    if (closeTimer.current != null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const openMenu = (label: string) => {
    clearCloseTimer();
    setMenu(label);
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimer.current = window.setTimeout(() => setMenu(null), 180);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setMenu(null);
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);

  useEffect(() => () => clearCloseTimer(), []);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    let alive = true;
    authApi
      .me()
      .then((data) => {
        if (alive) setUser(data.user);
      })
      .catch(() => {
        if (alive) setUser(null);
      });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[80] overflow-visible bg-[#0c0b0a] text-[#faf9f7] transition-shadow duration-300 ${
        scrolled || open || menu ? "shadow-lg shadow-black/30" : ""
      }`}
    >
      <div className="mx-auto flex h-[72px] w-full max-w-[1600px] items-center gap-3 px-4 lg:gap-4 lg:px-5 xl:px-8">
        <BrandLogo priority imgClassName="h-8 w-auto max-w-[168px] object-contain sm:h-9 sm:max-w-[210px] xl:h-10 xl:max-w-[240px]" />

        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-2 whitespace-nowrap lg:flex xl:gap-3.5">
          {groups.map((group) => {
            const active = group.href
              ? group.href === "/"
                ? pathname === "/"
                : pathname.startsWith(group.href)
              : group.items?.some((item) => pathname.startsWith(item.href));
            if (!group.items) {
              return (
                <Link
                  key={group.label}
                  href={group.href || "/"}
                  className={`relative text-[11px] transition-colors xl:text-[13px] ${
                    active ? "text-brass" : "text-[#faf9f7] hover:text-brass-soft"
                  }`}
                >
                  {group.label}
                </Link>
              );
            }
            return (
              <div
                key={group.label}
                className="relative"
                onMouseEnter={() => openMenu(group.label)}
                onMouseLeave={scheduleClose}
              >
                <button
                  type="button"
                  aria-expanded={menu === group.label}
                  aria-haspopup="true"
                  onClick={() => openMenu(group.label)}
                  className={`text-[11px] xl:text-[13px] ${
                    active ? "text-brass" : "text-[#faf9f7] hover:text-brass-soft"
                  }`}
                >
                  {group.label}
                </button>
                {menu === group.label ? (
                  <div className="absolute left-1/2 top-full z-[90] min-w-[220px] -translate-x-1/2 pt-3">
                    <div className="max-h-[70vh] overflow-y-auto border border-white/10 bg-[#0c0b0a] py-2 shadow-xl">
                      {group.items.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="block px-4 py-2 text-xs text-[#faf9f7] hover:bg-white/5 hover:text-brass-soft"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 lg:flex xl:gap-3">
          <SocialLinks linkClassName="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-[#faf9f7] transition hover:border-brass hover:text-brass-soft" />
          <ThemeModeButton />
          {user && (isAdminRole(user) || isMemberPortalRole(user)) ? (
            <Link
              href={defaultHomeForRole(user)}
              className="rounded-[2px] border border-brass px-2.5 py-2 text-[11px] text-brass transition hover:bg-brass/10 xl:px-4 xl:text-xs"
            >
              {isAdminRole(user) ? "Admin" : "Member"}
            </Link>
          ) : (
            <Link
              href="/login"
              className="rounded-[2px] border border-brass px-2.5 py-2 text-[11px] text-brass transition hover:bg-brass/10 xl:px-4 xl:text-xs"
            >
              Login
            </Link>
          )}
          <Link
            href="/apply"
            className="brass-gradient rounded-[2px] px-2.5 py-2 text-[11px] font-semibold text-brand-ink transition hover:brightness-105 xl:px-4 xl:text-xs"
          >
            Apply
          </Link>
        </div>

        <div className="ml-auto flex items-center gap-2 lg:hidden">
          <ThemeModeButton />
          <button
            type="button"
            aria-label="Toggle menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/15 text-[#faf9f7]"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">Menu</span>
            <div className="space-y-1.5">
              <span className={`block h-0.5 w-5 bg-[#faf9f7] transition ${open ? "translate-y-2 rotate-45" : ""}`} />
              <span className={`block h-0.5 w-5 bg-[#faf9f7] transition ${open ? "opacity-0" : ""}`} />
              <span className={`block h-0.5 w-5 bg-[#faf9f7] transition ${open ? "-translate-y-2 -rotate-45" : ""}`} />
            </div>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="max-h-[80vh] overflow-y-auto border-t border-white/10 bg-[#0c0b0a] lg:hidden"
          >
            <div className="container-page flex flex-col gap-4 py-4">
              {groups.map((group) => (
                <div key={group.label}>
                  {group.href ? (
                    <Link href={group.href} className="block px-3 py-2 text-sm text-brass">
                      {group.label}
                    </Link>
                  ) : (
                    <p className="px-3 py-2 text-sm text-brass">{group.label}</p>
                  )}
                  {group.items?.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="block px-5 py-2 text-sm text-[#faf9f7] hover:text-brass-soft"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              ))}
              <SocialLinks
                className="px-3"
                showLabels
                linkClassName="inline-flex items-center gap-2 text-sm text-[#faf9f7] hover:text-brass-soft"
              />
              <div className="mt-2 flex gap-3 px-3 pb-2">
                <Link
                  href={
                    user && (isAdminRole(user) || isMemberPortalRole(user))
                      ? defaultHomeForRole(user)
                      : "/login"
                  }
                  className="flex-1 rounded-[2px] border border-brass py-3 text-center text-sm text-brass"
                >
                  {user && isAdminRole(user)
                    ? "Admin"
                    : user && isMemberPortalRole(user)
                      ? "Member"
                      : "Login"}
                </Link>
                <Link
                  href="/apply"
                  className="brass-gradient flex-1 rounded-[2px] py-3 text-center text-sm font-semibold text-brand-ink"
                >
                  Apply
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
