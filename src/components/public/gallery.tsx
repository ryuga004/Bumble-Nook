"use client";

import { Images, ZoomIn } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useDialog } from "@/hooks/use-dialog";
import { useSwipe } from "@/hooks/use-swipe";
import type { MediaDto } from "@/lib/api-types";
import { CoverImage } from "./cover-image";
import { ImageViewer } from "./image-viewer";

const THUMBNAILS = 4;

export function Gallery({ images, title }: { images: MediaDto[]; title: string }) {
  const t = useTranslations("Book");
  const [index, setIndex] = useState(0);
  const { ref, isOpen, open, close, onClose } = useDialog();
  const step = (by: number) => setIndex((i) => (i + by + images.length) % images.length);
  const swipe = useSwipe({ onSwipeLeft: () => step(1), onSwipeRight: () => step(-1), disabled: images.length < 2 });
  const overflow = images.length > THUMBNAILS;
  const thumbnails = overflow ? images.slice(0, THUMBNAILS - 1) : images;
  const current = images[index] ?? null;

  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        {...swipe}
        onClick={(event) => open(event.currentTarget)}
        disabled={!current}
        aria-label={t("openViewer", { title })}
        className="group relative block aspect-[4/3] w-full touch-pan-y rounded-2xl bg-surface-container p-4 md:p-6"
      >
        <span className="relative block size-full overflow-hidden rounded-xl bg-surface-bright">
          <CoverImage
            media={current}
            alt={title}
            sizes="(min-width: 1200px) 520px, (min-width: 768px) 45vw, 100vw"
            priority
            shimmer={false}
            className="object-contain transition-transform duration-[250ms] ease-image motion-safe:group-hover:scale-[1.04]"
          />
        </span>
        {current && (
          <span className="absolute right-6 bottom-6 inline-flex items-center gap-1 rounded-full bg-navy px-4 py-1 text-label-md text-surface-bright md:right-8 md:bottom-8">
            <ZoomIn className="size-4" aria-hidden="true" />
            <span className="hidden md:inline">{t("clickToZoom")}</span>
            <span className="md:hidden">{t("tapToZoom")}</span>
          </span>
        )}
      </button>

      {images.length > 1 && (
        <ul className="grid grid-cols-4 gap-2 md:gap-4">
          {thumbnails.map((media, i) => (
            <li key={media.id}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={t("showImage", { number: i + 1 })}
                aria-current={i === index ? "true" : undefined}
                className={`block aspect-square w-full rounded-md border-2 bg-surface-container p-1 ${i === index ? "border-navy" : "border-transparent"}`}
              >
                <span className="relative block size-full overflow-hidden rounded-sm">
                  <Image src={media.url} alt="" fill sizes="120px" className="object-cover" />
                </span>
              </button>
            </li>
          ))}
          {overflow && (
            <li>
              <button
                type="button"
                onClick={(event) => {
                  setIndex(THUMBNAILS - 1);
                  open(event.currentTarget);
                }}
                className="flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-md border border-outline-variant bg-surface-container text-label-md hover:bg-surface-container-high"
              >
                <Images className="size-5" aria-hidden="true" />
                {t("more", { count: images.length - thumbnails.length })}
              </button>
            </li>
          )}
        </ul>
      )}

      <ImageViewer
        ref={ref}
        isOpen={isOpen}
        onClose={onClose}
        onRequestClose={close}
        images={images}
        index={index}
        onIndexChange={setIndex}
        title={title}
      />
    </div>
  );
}
