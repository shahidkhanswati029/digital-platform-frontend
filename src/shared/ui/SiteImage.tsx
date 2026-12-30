import Image, { type ImageProps } from "next/image";

type SiteImageProps = Omit<ImageProps, "src" | "alt"> & {
  src: string;
  alt: string;
};

function needsPlainImage(src: string) {
  return src.startsWith("/api/") || src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:");
}

/** Renders local files through next/image and uploaded media without the optimizer. */
export function SiteImage({ src, alt, className, fill, sizes, priority, width, height }: SiteImageProps) {
  if (needsPlainImage(src)) {
    if (fill) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className={`absolute inset-0 h-full w-full ${className || ""}`} />
      );
    }
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} width={width} height={height} className={className} />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      className={className}
      fill={fill}
      sizes={sizes}
      priority={priority}
      width={width}
      height={height}
    />
  );
}
