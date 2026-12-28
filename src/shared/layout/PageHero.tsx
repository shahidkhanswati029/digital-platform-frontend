"use client";

import { motion, useReducedMotion } from "framer-motion";

export function PageHero({
  title,
  subtitle,
  eyebrow = "LGA Digital",
}: {
  title: string;
  subtitle: string;
  eyebrow?: string;
}) {
  const reduce = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-brand-ink pt-[72px]">
      <div className="pointer-events-none absolute inset-0 opacity-40">
        <div className="absolute -left-20 top-10 h-56 w-56 rounded-full bg-leather/40 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-64 w-64 rounded-full bg-brass/20 blur-3xl" />
      </div>
      <div className="container-page relative py-16 md:py-20">
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="section-label hero-copy-accent"
        >
          {eyebrow}
        </motion.p>
        <motion.h1
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="hero-copy mt-4 max-w-3xl font-display text-4xl md:text-5xl"
        >
          {title}
        </motion.h1>
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.16 }}
          className="hero-copy-accent mt-4 max-w-2xl text-sm md:text-base"
        >
          {subtitle}
        </motion.p>
        <motion.div
          initial={reduce ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.8, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 h-px w-24 origin-left bg-brass"
        />
      </div>
    </section>
  );
}
