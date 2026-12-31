"use client";

import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { useSwipe } from "@/hooks/use-swipe";
import type { MediaDto } from "@/lib/api-types";

const roundButton = "inline-flex size-12 shrink-0 items-center justify-center rounded-full text-navy";

export function ImageViewer({
  ref,
  isOpen,
  onClose,
  onRequestClose,
  images,
  index,
  onIndexChange,
  title,
}: {
  ref: RefObject<HTMLDialogElement | null>;
  isOpen: boolean;
  onClose: () => void;
  onRequestClose: () => void;
  images: MediaDto[];
  index: number;
  onIndexChange: (index: number) => void;
  title: string;
}) {
  const t = useTranslations("Viewer");
  const [zoomed, setZoomed] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const many = images.length > 1;
  const image = images[index];

  function go(step: number) {
    setZoomed(false);
    onIndexChange((index + step + images.length) % images.length);
  }

  const swipe = useSwipe({ onSwipeLeft: () => go(1), onSwipeRight: () => go(-1), disabled: zoomed || !many });

  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el || !zoomed) return;
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    el.scrollTop = (el.scrollHeight - el.clientHeight) / 2;
  }, [zoomed]);

  function onKeyDown(event: KeyboardEvent) {
    if (!many || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    go(event.key === "ArrowLeft" ? -1 : 1);
  }

  return (
    <dialog
      ref={ref}
      aria-label={t("label", { title })}
      onClose={() => {
        setZoomed(false);
        onClose();
      }}
      onKeyDown={onKeyDown}
      className="on-navy m-0 h-dvh max-h-none w-screen max-w-none flex-col bg-navy p-0 text-surface-bright backdrop:bg-navy open:flex"
    >
      {isOpen && image && (
        <>
          <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-4 p-4 md:px-8 md:py-6">
            <p className="text-label-lg" aria-live="polite">
              {t("counter", { current: index + 1, total: images.length })}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                aria-pressed={zoomed}
                aria-label={t("zoom")}
                className={`${roundButton} bg-surface-container`}
              >
                {zoomed ? <ZoomOut aria-hidden="true" /> : <ZoomIn aria-hidden="true" />}
              </button>
              <button type="button" onClick={onRequestClose} aria-label={t("close")} className={`${roundButton} bg-surface-bright`}>
                <X aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 px-4 md:px-28">
            <div className="aspect-[4/3] max-h-[calc(100%-4rem)] w-full max-w-2xl rounded-xl bg-surface-bright p-2 md:p-5">
              <div
                ref={scroller}
                {...(zoomed ? {} : swipe)}
                onDoubleClick={() => setZoomed((z) => !z)}
                className={`size-full select-none ${zoomed ? "cursor-zoom-out overflow-auto" : "cursor-zoom-in touch-pinch-zoom overflow-hidden touch-pan-y"}`}
              >
                <div className={`relative ${zoomed ? "size-[150%]" : "size-full"}`}>
                  <Image
                    key={image.id}
                    src={image.url}
                    alt={t("alt", { title, current: index + 1 })}
                    fill
                    sizes="(min-width: 768px) 1008px, 150vw"
                    loading="eager"
                    draggable={false}
                    className="object-contain"
                  />
                </div>
              </div>
            </div>
            <p className="max-w-xs text-center text-body-md text-balance opacity-90 md:max-w-none">
              <span className="hidden md:inline">{t("hintDesktop")}</span>
              <span className="md:hidden">{t("hintTouch")}</span>
            </p>
          </div>

          <div className="flex min-h-20 items-center justify-between gap-4 p-4">
            {many && (
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={t("previous")}
                className={`${roundButton} bg-surface-container md:fixed md:top-1/2 md:left-[max(2rem,calc(50vw-568px))] md:-translate-y-1/2`}
              >
                <ChevronLeft aria-hidden="true" />
              </button>
            )}
            <div className="flex flex-1 flex-wrap justify-center gap-2" aria-hidden="true">
              {many &&
                images.length <= 12 &&
                images.map((m, i) => (
                  <span key={m.id} className={`size-2.5 rounded-full ${i === index ? "bg-surface-bright" : "bg-outline"}`} />
                ))}
            </div>
            {many && (
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={t("next")}
                className={`${roundButton} bg-surface-container md:fixed md:top-1/2 md:right-[max(2rem,calc(50vw-568px))] md:-translate-y-1/2`}
              >
                <ChevronRight aria-hidden="true" />
              </button>
            )}
          </div>
        </>
      )}
    </dialog>
  );
}
