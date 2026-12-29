"use client";

import { Play, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useDialog } from "@/hooks/use-dialog";
import Image from "next/image";
import type { MediaDto } from "@/lib/api-types";
import { SITE_IMAGES } from "./constants";

export function VideoDialog({ video, title }: { video: MediaDto; title: string }) {
  const t = useTranslations("Video");
  const { ref, isOpen, open, close, onClose } = useDialog();

  return (
    <>
      <button
        type="button"
        onClick={(event) => open(event.currentTarget)}
        aria-label={t("play", { title })}
        className="relative block aspect-video w-full overflow-hidden rounded-xl bg-surface-container"
      >
        <Image src={SITE_IMAGES.flipThrough} alt="" fill sizes="(min-width: 1024px) 540px, 100vw" className="object-cover" />
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="inline-flex size-16 items-center justify-center rounded-full bg-bumble-yellow">
            <Play className="size-7 fill-current" aria-hidden="true" />
          </span>
        </span>
      </button>

      <dialog
        ref={ref}
        onClose={onClose}
        aria-label={t("label", { title })}
        className="on-navy m-auto w-[min(60rem,calc(100vw-2rem))] max-w-none rounded-xl bg-navy p-4 text-surface-bright backdrop:bg-navy/90"
      >
        <div className="mb-4 flex justify-end">
          <button
            type="button"
            onClick={close}
            aria-label={t("close")}
            className="inline-flex size-12 items-center justify-center rounded-full bg-surface-bright text-navy"
          >
            <X aria-hidden="true" />
          </button>
        </div>
        {isOpen && (
          <video src={video.url} controls autoPlay playsInline preload="metadata" className="max-h-[75dvh] w-full rounded-md" />
        )}
      </dialog>
    </>
  );
}
