import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "ghost" | "dark" | "ghostLight";

const styles: Record<Variant, string> = {
  primary:
    "brass-gradient text-brand-ink font-semibold shadow-[0_10px_30px_rgba(184,149,108,0.25)] hover:brightness-105",
  ghost: "border border-brass text-brass hover:bg-brass/10",
  ghostLight: "border border-brass-soft/80 text-[#E8E0D4] hover:bg-white/10",
  dark: "bg-brand-ink text-brand-paper hover:bg-[#1a1816]",
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center rounded-[2px] px-5 py-3 text-sm transition-all duration-300 ${styles[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}
