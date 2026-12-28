import Image from "next/image";
import Link from "next/link";

type BrandLogoProps = {
  href?: string | null;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
};

/** Official PLGMEA mark copied from plgmea.pk. Light plate keeps the brown artwork readable on dark chrome. */
export function BrandLogo({
  href = "/",
  className = "",
  imgClassName = "h-9 w-auto sm:h-10",
  priority = false,
}: BrandLogoProps) {
  const mark = (
    <span className={`inline-flex items-center rounded-[2px] bg-[#faf9f7] px-1.5 py-1 ${className}`}>
      <Image
        src="/images/plgmea-logo.png"
        alt="Pakistan Leather Garments Manufacturers and Exporters Association"
        width={328}
        height={62}
        className={imgClassName}
        priority={priority}
      />
    </span>
  );

  if (!href) return mark;

  return (
    <Link href={href} className="inline-flex shrink-0" aria-label="PLGMEA home">
      {mark}
    </Link>
  );
}
