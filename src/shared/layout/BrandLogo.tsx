"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SiteImage } from "@/shared/ui/SiteImage";
import { api } from "@/shared/api/client";

type BrandLogoProps = {
  href?: string | null;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
};

const FALLBACK_SRC = "/images/plgmea-logo.png";
const FALLBACK_ALT = "Pakistan Leather Garments Manufacturers and Exporters Association";

/** Official association mark. Admin can replace the logo from Site settings. */
export function BrandLogo({
  href = "/",
  className = "",
  imgClassName = "h-9 w-auto sm:h-10",
  priority = false,
}: BrandLogoProps) {
  const [src, setSrc] = useState(FALLBACK_SRC);
  const [alt, setAlt] = useState(FALLBACK_ALT);

  useEffect(() => {
    let alive = true;
    api
      .meta()
      .then((meta) => {
        if (!alive) return;
        if (meta.logoUrl) setSrc(meta.logoUrl);
        if (meta.logoAlt) setAlt(meta.logoAlt);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const mark = (
    <span className={`inline-flex items-center rounded-[2px] bg-[#faf9f7] px-1.5 py-1 ${className}`}>
      <SiteImage src={src} alt={alt} width={328} height={62} className={imgClassName} priority={priority} />
    </span>
  );

  if (!href) return mark;

  return (
    <Link href={href} className="inline-flex shrink-0" aria-label="PLGMEA home">
      {mark}
    </Link>
  );
}
