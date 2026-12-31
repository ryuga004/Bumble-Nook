"use client";

import Image from "next/image";
import { useState } from "react";
import type { MediaDto } from "@/lib/api-types";
import { BeeMascot } from "./bee-mascot";

export function CoverImage({
  media,
  alt,
  sizes,
  className = "object-cover",
  eager = false,
  priority = false,
}: {
  media: MediaDto | null;
  alt: string;
  sizes: string;
  className?: string;
  eager?: boolean;
  priority?: boolean;
}) {
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  if (!media || state === "failed") {
    return (
      <span
        className="flex size-full items-center justify-center bg-surface-container-low"
        {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}
      >
        <BeeMascot className="w-1/2 max-w-24 opacity-80" />
      </span>
    );
  }

  return (
    <>
      {state === "loading" && <span className="skeleton absolute inset-0" aria-hidden="true" />}
      <Image
        src={media.url}
        alt={alt}
        fill
        sizes={sizes}
        preload={priority}
        loading={eager || priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        onLoad={() => setState("ready")}
        onError={() => setState("failed")}
        className={`transition-opacity duration-200 ${state === "ready" ? "opacity-100" : "opacity-0"} ${className}`}
      />
    </>
  );
}
