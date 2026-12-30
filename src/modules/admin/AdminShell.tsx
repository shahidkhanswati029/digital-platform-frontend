"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { authApi, type AuthUser } from "@/modules/auth/api";
import { isAdminRole } from "@/modules/admin/api";
import { adminNav } from "@/modules/admin/nav";
import { OverlayLoader, PageLoader, UnavailableNotice, useToast } from "@/shared/feedback";
import { isUnauthorizedError, userFacingError } from "@/shared/api/request";
import { BrandLogo } from "@/shared/layout/BrandLogo";
import ThemeModeButton from "@/shared/theme/ThemeModeButton";

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const reduce = useReducedMotion();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authError, setAuthError] = useState("");
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    let alive = true;
    setChecking(true);
    setAuthError("");
    (async () => {
      try {
        const data = await authApi.me();
        if (!alive) return;
        if (!isAdminRole(data.user)) {
          // Members belong on /member — never mix dashboards
          if (
            data.user.role === "MEMBER" ||
            data.user.role === "EXECUTIVE" ||
            data.user.role === "OFFICE_BEARER"
          ) {
            router.replace("/member");
            return;
          }
          toast.error("Admin or secretariat access required", "Forbidden");
          router.replace("/");
          return;
        }
        setUser(data.user);
      } catch (err) {
        if (!alive) return;
        if (isUnauthorizedError(err)) {
          router.replace(`/login?next=${encodeURIComponent(pathname)}`);
          return;
        }
        const message = userFacingError(err, "The server is not responding. Please wait a moment and try again.");
        setAuthError(message);
        toast.error(message, "Server unavailable");
      } finally {
        if (alive) setChecking(false);
      }
    })();
    return () => {
      alive = false;
    };
    // Intentionally once per mount / path change for auth gate
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, router, retryTick]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const activeHref = useMemo(() => {
    const exact = adminNav.find((item) => item.href === pathname);
    if (exact) return exact.href;
    const nested = [...adminNav]
      .filter((item) => item.href !== "/admin" && pathname.startsWith(item.href))
      .sort((a, b) => b.href.length - a.href.length)[0];
    return nested?.href || "/admin";
  }, [pathname]);

  async function onLogout() {
    setLoggingOut(true);
    try {
      await authApi.logout();
      toast.success("Signed out of admin", "Session closed");
      router.replace("/login");
    } catch (err) {
      toast.error(userFacingError(err, "Logout failed"));
    } finally {
      setLoggingOut(false);
    }
  }

  if (checking) {
    return <PageLoader fullScreen label="Opening admin" />;
  }

  if (authError) {
    return (
      <UnavailableNotice
        message={authError}
        retrying={checking}
        onRetry={() => setRetryTick((value) => value + 1)}
      />
    );
  }

  if (!user) return <PageLoader fullScreen label="Opening admin" />;

  const groups = [
    { key: "core", label: "Operations" },
    { key: "people", label: "People" },
    { key: "content", label: "Content" },
    { key: "presence", label: "Presence" },
    { key: "system", label: "System" },
  ] as const;

  return (
    <div className="relative h-[100svh] overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(184,149,108,0.14),transparent_34%),linear-gradient(180deg,var(--mist),var(--paper))] text-ink">
      <OverlayLoader open={loggingOut} label="Signing out…" />

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          aria-hidden
          className="absolute -left-24 top-24 h-64 w-64 rounded-full bg-brass/10 blur-3xl"
          animate={reduce ? undefined : { x: [0, 30, 0], y: [0, 18, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden
          className="absolute bottom-10 right-0 h-72 w-72 rounded-full bg-leather/10 blur-3xl"
          animate={reduce ? undefined : { x: [0, -24, 0], y: [0, -16, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <div className="relative z-10 mx-auto flex h-full max-w-[1600px]">
        <aside className="hidden h-full w-[280px] shrink-0 border-r border-line/80 bg-brand-ink text-brand-paper lg:flex lg:flex-col">
          <div className="shrink-0 border-b border-white/10 px-6 py-7">
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <BrandLogo href="/" imgClassName="h-10 w-auto max-w-[220px] object-contain" />
              <p className="mt-2 text-[11px] tracking-[0.28em] text-brass-soft">ADMIN CONSOLE</p>
            </motion.div>
          </div>

          <nav data-scroll-pane className="min-h-0 flex-1 space-y-6 overflow-y-auto overscroll-contain px-4 py-6">
            {groups.map((group, gi) => (
              <div key={group.key}>
                <motion.p
                  initial={reduce ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * gi }}
                  className="mb-2 px-3 text-[10px] tracking-[0.22em] text-brass"
                >
                  {group.label.toUpperCase()}
                </motion.p>
                <div className="space-y-1">
                  {adminNav
                    .filter((item) => item.group === group.key)
                    .map((item, i) => {
                      const active = item.href === activeHref;
                      return (
                        <motion.div
                          key={item.href}
                          initial={reduce ? false : { opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.04 * i + 0.08 * gi }}
                        >
                          <Link
                            href={item.href}
                            className={`group relative block overflow-hidden rounded-[2px] px-3 py-3 transition ${
                              active
                                ? "bg-white/10 text-brass-soft"
                                : "text-brand-paper/75 hover:bg-white/5 hover:text-brand-paper"
                            }`}
                          >
                            {active ? (
                              <motion.span
                                layoutId="admin-nav-active"
                                className="absolute inset-y-0 left-0 w-[2px] bg-brass"
                              />
                            ) : null}
                            <span className="block text-sm font-medium">{item.label}</span>
                            <span className="mt-0.5 block text-[11px] text-brand-paper/45 transition group-hover:text-brand-paper/65">
                              {item.description}
                            </span>
                          </Link>
                        </motion.div>
                      );
                    })}
                </div>
              </div>
            ))}
          </nav>

          <div className="shrink-0 border-t border-white/10 p-4">
            <p className="truncate text-sm text-brand-paper">{user.fullName}</p>
            <p className="truncate text-xs text-brass-soft">Admin · {user.role}</p>
            <div className="mt-3 flex items-center gap-2">
              <Link
                href="/"
                className="flex-1 rounded-[2px] border border-white/15 px-3 py-2 text-center text-xs text-brand-paper/80 transition hover:border-brass/50"
              >
                Public site
              </Link>
              <button
                type="button"
                onClick={onLogout}
                className="flex-1 rounded-[2px] border border-brass/40 px-3 py-2 text-xs text-brass-soft transition hover:bg-brass/10"
              >
                Sign out
              </button>
            </div>
          </div>
        </aside>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <header className="z-20 shrink-0 border-b border-line/80 bg-paper/85 backdrop-blur-md">
            <div className="flex items-center justify-between gap-3 px-4 py-4 md:px-8">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className="inline-flex h-10 w-10 items-center justify-center border border-line lg:hidden"
                  aria-label="Open admin menu"
                  onClick={() => setMobileOpen(true)}
                >
                  <span className="block space-y-1.5">
                    <span className="block h-0.5 w-4 bg-ink" />
                    <span className="block h-0.5 w-4 bg-ink" />
                    <span className="block h-0.5 w-4 bg-ink" />
                  </span>
                </button>
                <div>
                  <p className="text-[11px] tracking-[0.2em] text-brass">ADMINISTRATION</p>
                  <p className="font-display text-2xl leading-none md:text-3xl">
                    {adminNav.find((n) => n.href === activeHref)?.label || "Dashboard"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <ThemeModeButton />
                <Link
                  href="/"
                  className="hidden rounded-[2px] border border-line px-3 py-2 text-xs text-muted transition hover:border-brass/40 hover:text-ink sm:inline-flex"
                >
                  View site
                </Link>
              </div>
            </div>
          </header>

          <main data-scroll-pane className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6 md:px-8 md:py-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={pathname}
                initial={reduce ? false : { opacity: 0, y: 18, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduce ? undefined : { opacity: 0, y: -10, filter: "blur(3px)" }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            className="fixed inset-0 z-40 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-brand-ink/50"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="relative flex h-full w-[280px] flex-col bg-brand-ink text-brand-paper"
            >
              <div className="shrink-0 border-b border-white/10 px-5 py-6">
                <BrandLogo href="/" imgClassName="h-9 w-auto max-w-[200px] object-contain" />
                <p className="mt-2 text-xs tracking-[0.18em] text-brass-soft">ADMIN CONSOLE</p>
                <p className="mt-1 text-xs text-brass-soft">{user.fullName}</p>
              </div>
              <nav data-scroll-pane className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain p-3">
                {adminNav.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`block rounded-[2px] px-3 py-3 text-sm ${
                      item.href === activeHref
                        ? "bg-white/10 text-brass-soft"
                        : "text-brand-paper/80"
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="shrink-0 p-4">
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full rounded-[2px] border border-brass/40 py-2.5 text-sm text-brass-soft"
                >
                  Sign out
                </button>
              </div>
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
