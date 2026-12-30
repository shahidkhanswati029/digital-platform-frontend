"use client";

import { useEffect, useState } from "react";
import { api } from "@/shared/api/client";

function SocialIcon({ name }: { name: "Facebook" | "Instagram" }) {
  if (name === "Facebook") {
    return (
      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true" fill="currentColor">
        <path d="M14.5 8.5V6.8c0-.7.5-1.3 1.2-1.3H17V3h-2.1C12.4 3 11 4.5 11 6.6v1.9H9v2.7h2V21h3.2v-9.8h2.3l.5-2.7h-2.8z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <circle cx="12" cy="12" r="3.4" />
      <circle cx="16.6" cy="7.4" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

type SocialLinksProps = {
  className?: string;
  linkClassName?: string;
  showLabels?: boolean;
};

/** Official Facebook and Instagram profiles. Admin can change the URLs in Site settings. */
export function SocialLinks({
  className = "",
  linkClassName = "",
  showLabels = false,
}: SocialLinksProps) {
  const [facebookUrl, setFacebookUrl] = useState("https://www.facebook.com/PLGMEA");
  const [instagramUrl, setInstagramUrl] = useState("https://www.instagram.com/plgmea/");

  useEffect(() => {
    let alive = true;
    api
      .meta()
      .then((meta) => {
        if (!alive) return;
        if (meta.facebookUrl) setFacebookUrl(meta.facebookUrl);
        if (meta.instagramUrl) setInstagramUrl(meta.instagramUrl);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const links = [
    { name: "Facebook" as const, href: facebookUrl },
    { name: "Instagram" as const, href: instagramUrl },
  ];

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {links.map((item) => (
        <a
          key={item.name}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`PLGMEA on ${item.name}`}
          className={linkClassName}
        >
          <SocialIcon name={item.name} />
          {showLabels ? <span>{item.name}</span> : null}
        </a>
      ))}
    </div>
  );
}
