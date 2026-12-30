"use client";

import { SiteImage } from "@/shared/ui/SiteImage";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import type { HomePayload } from "@/shared/api/client";
import { ButtonLink } from "@/shared/ui/ButtonLink";
import { Reveal, Stagger, StaggerItem } from "@/shared/motion/Reveal";
import { LgaAssistant } from "@/modules/rag/LgaAssistant";
import { displayOfficeRegionLabel, displayRegionDescription, displayRegionName, displayTagline } from "@/shared/regions";

const leadershipLinks = [
  { href: "/leadership/secretariat", label: "Secretariat" },
  { href: "/leadership/office-bearers", label: "Office Bearers" },
  { href: "/leadership/executive-members", label: "Executive Members" },
  { href: "/leadership/executive-committee", label: "Executive Committee" },
];

function formatEventDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("en-PK", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Karachi",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function LandingView({ data }: { data: HomePayload }) {
  const reduce = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "8%"]);

  const event = data.upcomingEvents[0];

  return (
    <div className="bg-paper text-ink">
      {/* HERO — centered, animated */}
      <section ref={heroRef} className="relative min-h-[100svh] overflow-hidden bg-brand-ink">
        <motion.div
          style={reduce ? undefined : { y: imageY }}
          className="absolute inset-0"
        >
          <motion.div
            className="absolute inset-0"
            initial={reduce ? false : { scale: 1.12 }}
            animate={reduce ? undefined : { scale: [1.12, 1.04, 1.12], x: ["0%", "-1.4%", "0%"] }}
            transition={reduce ? undefined : { duration: 18, repeat: Infinity, ease: "easeInOut" }}
          >
              <SiteImage
                src={data.meta.heroImageUrl || "/images/hero-leather-atelier.jpg"}
              alt="Premium leather atelier"
              fill
              priority
              className="object-cover"
              sizes="100vw"
            />
          </motion.div>
        </motion.div>
        <div className="hero-scrim absolute inset-0 z-[1]" />
        <div className="hero-sheen pointer-events-none absolute inset-0 z-[2]" aria-hidden />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/3 z-[3] h-56 w-56 -translate-x-1/2 rounded-full bg-brass/20 blur-3xl"
          animate={reduce ? undefined : { opacity: [0.25, 0.5, 0.25], scale: [1, 1.15, 1] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />

        <motion.div
          style={reduce ? undefined : { y: textY }}
          className="relative z-10 flex min-h-[100svh] flex-col items-center justify-center px-5 pb-16 pt-[96px] text-center"
        >
          <div className="mx-auto flex w-full max-w-4xl flex-col items-center">
            <motion.p
              initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12 }}
              className="section-label hero-copy-accent"
            >
              {data.meta.homeHeroEyebrow || "Pakistan · North · South & Central"}
            </motion.p>
            <motion.span
              aria-hidden
              initial={reduce ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.8, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 h-px w-24 origin-center bg-brass"
            />
            <motion.h1
              initial={reduce ? false : { opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="hero-copy mt-6 font-display text-5xl leading-[1.05] sm:text-6xl md:text-7xl"
            >
              {data.meta.brand.split(" ").slice(0, -1).join(" ") || data.meta.brand}
              <span className="hero-copy-accent mt-1 block">
                {data.meta.brand.split(" ").slice(-1)[0] || data.meta.shortName}
              </span>
            </motion.h1>
            <motion.p
              initial={reduce ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="hero-copy-muted mt-5 max-w-xl text-base md:text-lg"
            >
              {displayTagline(data.meta.tagline)}
            </motion.p>
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.52 }}
              className="mt-8 flex flex-wrap items-center justify-center gap-3"
            >
              <ButtonLink href="/apply">{data.meta.homeApplyLabel || "Apply for Membership"}</ButtonLink>
              <ButtonLink href="/login" variant="ghostLight">
                {data.meta.homeLoginLabel || "Member Login"}
              </ButtonLink>
            </motion.div>
            <motion.p
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.78, duration: 0.8 }}
              className="hero-copy-accent mt-10 text-[11px] tracking-[0.22em]"
            >
              {data.offices.map((o) => o.city.toUpperCase()).join(" · ")} ·{" "}
              {data.meta.executiveSeatCount} EXECUTIVE SEATS
            </motion.p>
          </div>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.1, duration: 1 }}
          className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 md:block"
        >
          <motion.div
            animate={reduce ? undefined : { y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
            className="h-8 w-px bg-gradient-to-b from-brass to-transparent"
          />
        </motion.div>
      </section>

      {/* Regions */}
      <section className="bg-brand-ink text-brand-paper">
        <div className="container-page grid gap-8 py-12 md:grid-cols-[1.2fr_1fr_1fr_auto] md:items-end">
          <Reveal>
            <h2 className="font-display text-3xl md:text-4xl">{data.meta.homeRegionsHeading || "Two regions. One craft."}</h2>
          </Reveal>
          {data.regions.map((region, i) => (
            <Reveal key={region.id} delay={0.08 * (i + 1)}>
              <p className="text-sm text-brass">{displayRegionName(region.code, region.name)}</p>
              <p className="mt-1 text-sm text-white/55">{displayRegionDescription(region.code, region.description)}</p>
            </Reveal>
          ))}
          <Reveal delay={0.3}>
            <Link href="/offices" className="text-sm text-brand-paper/80 hover:text-brass-soft">
              View offices →
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Leadership */}
      <section className="container-page py-20 md:py-28">
        <Reveal>
          <p className="section-label">{data.meta.homeLeadershipLabel || "Leadership"}</p>
          <h2 className="mt-3 font-display text-4xl md:text-5xl">
            Executive body of {data.meta.executiveSeatCount}
          </h2>
          <p className="mt-3 max-w-2xl text-muted">
            Secretariat · Office Bearers · Executive Members · Executive Committee
          </p>
        </Reveal>
        <Stagger className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4" delay={0.1}>
          {leadershipLinks.map((item) => (
            <StaggerItem key={item.href}>
              <Link href={item.href} className="group block border-t border-line pt-5">
                <motion.span
                  className="block h-px w-0 bg-brass transition-all duration-500 group-hover:w-full"
                  aria-hidden
                />
                <p className="mt-4 text-base font-semibold text-ink">{item.label}</p>
                <p className="mt-2 text-sm text-muted transition group-hover:text-brass">
                  View directory →
                </p>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Technical Assistance */}
      <section className="bg-mist">
        <div className="container-page grid items-center gap-10 py-16 lg:grid-cols-2 lg:gap-14 lg:py-24">
          <Reveal className="relative aspect-[4/3] overflow-hidden">
            <motion.div
              whileHover={reduce ? undefined : { scale: 1.04 }}
              transition={{ duration: 0.8 }}
              className="absolute inset-0"
            >
              <SiteImage
                src={data.meta.technicalImageUrl || "/images/section-technical.jpg"}
                alt={data.meta.technicalImageAlt || "Leather craftsmanship and technical assistance"}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </motion.div>
          </Reveal>
          <Reveal delay={0.12}>
            <p className="section-label">{data.meta.homeTechnicalLabel || "Technical Assistance"}</p>
            <h2 className="mt-3 whitespace-pre-line font-display text-4xl md:text-5xl">
              {data.meta.homeTechnicalHeading || "From development\nto logistics."}
            </h2>
            <div className="mt-6 flex flex-wrap gap-2">
              {data.taStages.map((stage, i) => (
                <motion.span
                  key={stage}
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.05 * i, duration: 0.4 }}
                  className="rounded-[2px] border border-line bg-paper px-3 py-1.5 text-[11px] tracking-wide text-ink"
                >
                  {stage}
                </motion.span>
              ))}
            </div>
            <div className="mt-8">
              <ButtonLink href="/services/technical-assistance" variant="dark">
                Request support
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Services */}
      <section className="container-page py-20 md:py-28">
        <Reveal>
          <p className="section-label">{data.meta.homeServicesLabel || "Services"}</p>
          <h2 className="mt-3 font-display text-4xl">{data.meta.homeServicesHeading || "Built for member makers"}</h2>
        </Reveal>
        <Stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.services.map((service) => (
            <StaggerItem key={service.id}>
              <Link
                href={`/services/${service.slug}`}
                className="group block h-full border border-line bg-paper p-6 transition duration-500 hover:-translate-y-1 hover:border-brass/50 hover:shadow-[0_20px_50px_rgba(12,11,10,0.08)]"
              >
                <h3 className="text-lg font-semibold text-ink">{service.title}</h3>
                <p className="mt-3 text-sm text-muted">{service.summary}</p>
                <p className="mt-6 text-sm text-brass transition group-hover:translate-x-1">
                  Learn more →
                </p>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Upcoming event */}
      <section className="relative min-h-[320px] overflow-hidden bg-brand-ink md:min-h-[380px]">
        <SiteImage
          src={data.upcomingEvents[0] && (data.upcomingEvents[0] as { imageUrl?: string }).imageUrl
            ? String((data.upcomingEvents[0] as { imageUrl?: string }).imageUrl)
            : data.meta.garmentsImageUrl || "/images/section-garments.jpg"}
          alt={data.meta.garmentsImageAlt || "Leather garments"}
          fill
          className="object-cover opacity-70"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-brand-ink/60" />
        <div className="container-page relative z-10 flex min-h-[320px] flex-col justify-center gap-6 py-16 md:min-h-[380px] md:flex-row md:items-end md:justify-between">
          <Reveal>
            <p className="section-label hero-copy-accent">Upcoming event</p>
            <h2 className="hero-copy mt-3 font-display text-3xl md:text-4xl">
              {event ? `${event.title} · ${formatEventDate(event.startsAt)}` : "Events coming soon"}
            </h2>
            <p className="hero-copy-muted mt-3 text-sm">
              {event
                ? `${event.location} · Notified on portal & email`
                : "Members receive portal and email alerts"}
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <ButtonLink href="/events" variant="ghostLight">
              All events
            </ButtonLink>
          </Reveal>
        </div>
      </section>

      {/* Offices */}
      <section className="container-page py-20 md:py-28">
        <Reveal>
          <h2 className="font-display text-4xl">Offices</h2>
          <p className="mt-3 text-muted">Regional presence from the association directory.</p>
        </Reveal>
        <div className="mt-10 grid gap-4 lg:grid-cols-2">
          {data.offices.map((office, i) => (
            <Reveal key={office.id} delay={0.08 * i}>
              <div className="relative min-h-[240px] overflow-hidden border border-line bg-brand-ink text-brand-paper">
                {i === 1 && (
                  <SiteImage
                    src={data.meta.officesImageUrl || "/images/section-offices.jpg"}
                    alt={data.meta.officesImageAlt || "Association office"}
                    fill
                    className="object-cover opacity-50"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                )}
                <div className="relative z-10 flex h-full min-h-[240px] flex-col justify-end p-8">
                  <p className="text-xs tracking-[0.2em] text-brass">{displayOfficeRegionLabel(office.city, office.regionLabel).toUpperCase()}</p>
                  <h3 className="mt-3 font-display text-3xl">{office.city}</h3>
                  <p className="mt-2 text-sm text-brand-paper/80">{office.addressLine1}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {data.about ? (
        <section className="bg-mist">
          <div className="container-page py-16 md:py-24">
            <Reveal>
              <p className="section-label">Association</p>
              <h2 className="mt-3 font-display text-4xl">{data.about.title}</h2>
              <p className="mt-4 max-w-3xl text-muted">{data.about.summary}</p>
              <Link href="/about" className="mt-6 inline-block text-sm text-brass">
                Read full history →
              </Link>
            </Reveal>
          </div>
        </section>
      ) : null}

      <section className="container-page py-16 md:py-24">
        <Reveal>
          <p className="section-label">R&D Cell</p>
          <h2 className="mt-3 font-display text-4xl">Seminars, fairs & statistics</h2>
        </Reveal>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            { href: "/rd/seminars", title: "Work seminars", text: "Member meetings and works seminars." },
            { href: "/rd/fairs", title: "Fairs & exhibitions", text: "International pavilions and local expos." },
            { href: "/rd/exports", title: "Export statistics", text: "PBS leather commodities, July–May." },
          ].map((item) => (
            <Link key={item.href} href={item.href} className="border border-line bg-paper p-6 hover:border-brass/40">
              <h3 className="font-display text-2xl">{item.title}</h3>
              <p className="mt-3 text-sm text-muted">{item.text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-brand-ink text-brand-paper">
        <div className="container-page grid gap-10 py-16 md:grid-cols-2">
          <div>
            <p className="section-label hero-copy-accent">Search members</p>
            <h2 className="hero-copy mt-3 font-display text-3xl">Find a manufacturer</h2>
            <form action="/search" className="mt-6 flex gap-2">
              <input
                name="q"
                required
                placeholder="Company, contact or member ID"
                className="flex-1 border border-white/15 bg-white/5 px-4 py-3 text-sm text-brand-paper outline-none"
              />
              <button className="brass-gradient rounded-[2px] px-4 py-3 text-xs font-semibold text-brand-ink">
                Search
              </button>
            </form>
          </div>
          <div>
            <p className="section-label hero-copy-accent">Currency rates</p>
            <h2 className="hero-copy mt-3 font-display text-3xl">Pakistan Inter Bank</h2>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {(data.currency || []).map((rate) => (
                <div key={rate.code} className="border border-white/10 p-4">
                  <p className="text-xs text-brass-soft">{rate.label}</p>
                  <p className="mt-2 font-display text-3xl">{rate.rate}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {(data.links || []).length ? (
        <section className="container-page py-16">
          <h2 className="font-display text-3xl">Important links</h2>
          <div className="mt-6 flex flex-wrap gap-3">
            {(data.links || []).map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="border border-line px-4 py-2 text-sm hover:border-brass"
              >
                {link.title}
              </a>
            ))}
          </div>
        </section>
      ) : null}

      {/* Join CTA */}
      <section className="bg-leather">
        <div className="container-page py-20 text-center">
          <Reveal>
            <h2 className="font-display text-4xl text-brand-paper md:text-5xl">Join the association</h2>
            <p className="mx-auto mt-4 max-w-lg text-brass-soft">
              Apply · Pay securely · Access the portal
            </p>
            <div className="mt-8">
              <ButtonLink href="/apply">Start application</ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>
      <LgaAssistant />
    </div>
  );
}
