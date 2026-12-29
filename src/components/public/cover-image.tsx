import Image from "next/image";
import type { MediaDto } from "@/lib/api-types";
import { BeeMascot } from "./bee-mascot";

export function CoverImage({
  media,
  alt,
  sizes,
  className = "object-cover",
  eager = false,
}: {
  media: MediaDto | null;
  alt: string;
  sizes: string;
  className?: string;
  eager?: boolean;
}) {
  if (!media) {
    return (
      <span
        className="flex size-full items-center justify-center"
        {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}
      >
        <BeeMascot className="w-1/2 max-w-24" />
      </span>
    );
  }
  return (
    <Image
      src={media.url}
      alt={alt}
      fill
      sizes={sizes}
      unoptimized
      loading={eager ? "eager" : "lazy"}
      className={className}
    />
  );
}
