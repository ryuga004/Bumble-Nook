"use client";

import { ChevronDown, ChevronUp, Download, Minus, Plus, RotateCcw, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist/legacy/build/pdf.mjs";
import type { MediaDto } from "@/lib/api-types";
import { BeeMascot } from "./bee-mascot";
import { pillClass } from "./pill";

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
const ZOOM_STEP = 1.25;
const MAX_PAGE_WIDTH = 880;
const MAX_CANVAS_PIXELS = 8_000_000;
const PAGE_GAP = 16;

const clampZoom = (zoom: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(zoom * 100) / 100));

type Status = { kind: "loading"; progress: number | null } | { kind: "ready" } | { kind: "error" };

async function loadPdfjs() {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
  }
  return pdfjs;
}

function PdfPage({
  doc,
  number,
  width,
  ratio,
  root,
  onVisible,
  label,
}: {
  doc: PDFDocumentProxy;
  number: number;
  width: number;
  ratio: number;
  root: RefObject<HTMLDivElement | null>;
  onVisible: (page: number, visible: boolean) => void;
  label: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [pageRatio, setPageRatio] = useState(ratio);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const nearObserver = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      root: root.current,
      rootMargin: "150% 0px",
    });
    const visibleObserver = new IntersectionObserver(([entry]) => onVisible(number, entry.isIntersecting), {
      root: root.current,
      threshold: 0.35,
    });
    nearObserver.observe(el);
    visibleObserver.observe(el);
    return () => {
      nearObserver.disconnect();
      visibleObserver.disconnect();
    };
  }, [number, onVisible, root]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (!near) {
      el.replaceChildren();
      return;
    }
    let task: RenderTask | null = null;
    let cancelled = false;
    (async () => {
      try {
        const page = await doc.getPage(number);
        if (cancelled) return;
        const base = page.getViewport({ scale: 1 });
        setPageRatio(base.height / base.width);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        let scale = (width / base.width) * dpr;
        const pixels = base.width * base.height * scale * scale;
        if (pixels > MAX_CANVAS_PIXELS) scale *= Math.sqrt(MAX_CANVAS_PIXELS / pixels);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.className = "block size-full";
        canvas.setAttribute("aria-hidden", "true");
        task = page.render({ canvas, viewport });
        await task.promise;
        if (cancelled) return;
        el.replaceChildren(canvas);
      } catch {}
    })();
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [doc, number, width, near]);

  return (
    <div
      role="img"
      aria-label={label}
      data-page={number}
      className="relative mx-auto shrink-0 overflow-hidden rounded-sm bg-surface-bright shadow-lift"
      style={{ width, height: Math.round(width * pageRatio) }}
    >
      <div className="skeleton absolute inset-0 rounded-none" aria-hidden="true" />
      <div ref={box} className="absolute inset-0 bg-transparent" />
    </div>
  );
}

function PdfDocument({ file, title, onClose }: { file: MediaDto; title: string; onClose: () => void }) {
  const t = useTranslations("Pdf");
  const scroller = useRef<HTMLDivElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>({ kind: "loading", progress: null });
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [ratio, setRatio] = useState(1.414);
  const [attempt, setAttempt] = useState(0);
  const [available, setAvailable] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [current, setCurrent] = useState(1);
  const visible = useRef(new Set<number>());
  const anchor = useRef<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    let destroy: (() => void) | null = null;
    (async () => {
      try {
        const pdfjs = await loadPdfjs();
        if (cancelled) return;
        const task = pdfjs.getDocument({ url: file.url, disableRange: true });
        destroy = () => void task.destroy();
        task.onProgress = ({ loaded, total }: { loaded: number; total: number }) => {
          if (!cancelled) setStatus({ kind: "loading", progress: total ? Math.min(1, loaded / total) : null });
        };
        const pdf = await task.promise;
        const first = await pdf.getPage(1);
        if (cancelled) return;
        const viewport = first.getViewport({ scale: 1 });
        setRatio(viewport.height / viewport.width);
        setDoc(pdf);
        setStatus({ kind: "ready" });
      } catch {
        if (!cancelled) setStatus({ kind: "error" });
      }
    })();
    return () => {
      cancelled = true;
      destroy?.();
    };
  }, [file.url, attempt]);

  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const measure = () => setAvailable(el.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [status.kind]);

  const fitWidth = Math.max(200, Math.min(MAX_PAGE_WIDTH, available - 32));
  const width = Math.round(fitWidth * zoom);

  const onVisible = useCallback((page: number, isVisible: boolean) => {
    if (isVisible) visible.current.add(page);
    else visible.current.delete(page);
    if (visible.current.size) setCurrent(Math.min(...visible.current));
  }, []);

  const changeZoom = useCallback((next: number | ((zoom: number) => number)) => {
    const el = scroller.current;
    if (el && el.scrollHeight > 0) anchor.current = (el.scrollTop + el.clientHeight / 2) / el.scrollHeight;
    setZoom((z) => clampZoom(typeof next === "function" ? next(z) : next));
  }, []);

  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el || anchor.current === null) return;
    el.scrollTop = anchor.current * el.scrollHeight - el.clientHeight / 2;
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    anchor.current = null;
  }, [width]);

  useEffect(() => {
    const el = scroller.current;
    const inner = stack.current;
    if (!el || !inner) return;
    let startDistance = 0;
    let scale = 1;
    const distance = (touches: TouchList) =>
      Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);

    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      changeZoom((z) => z * Math.exp(-event.deltaY / 200));
    };
    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 2) return;
      startDistance = distance(event.touches);
      scale = 1;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (event.touches.length !== 2 || !startDistance) return;
      event.preventDefault();
      scale = distance(event.touches) / startDistance;
      inner.style.transform = `scale(${scale})`;
    };
    const onTouchEnd = () => {
      if (!startDistance) return;
      startDistance = 0;
      inner.style.transform = "";
      if (Math.abs(scale - 1) > 0.05) changeZoom((z) => z * scale);
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd);
    el.addEventListener("touchcancel", onTouchEnd);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [changeZoom, status.kind]);

  const pages = doc?.numPages ?? 0;

  function goTo(page: number) {
    const target = scroller.current?.querySelector<HTMLElement>(`[data-page="${page}"]`);
    if (!target || !scroller.current) return;
    scroller.current.scrollTo({ top: target.offsetTop - PAGE_GAP, behavior: "smooth" });
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.target instanceof HTMLInputElement) return;
    if (event.key === "+" || event.key === "=") changeZoom((z) => z * ZOOM_STEP);
    else if (event.key === "-") changeZoom((z) => z / ZOOM_STEP);
    else if (event.key === "0") changeZoom(1);
    else if (event.key === "ArrowRight" && current < pages) goTo(current + 1);
    else if (event.key === "ArrowLeft" && current > 1) goTo(current - 1);
    else return;
    event.preventDefault();
  }

  const iconButton =
    "inline-flex size-11 shrink-0 items-center justify-center rounded-full text-navy transition-[background-color,transform] duration-150 active:scale-95 disabled:opacity-40";

  return (
    <div className="flex h-full min-h-0 flex-col" onKeyDown={onKeyDown}>
      <header className="flex items-center gap-2 border-b border-surface-bright/15 px-3 py-2 md:px-6 md:py-3">
        <div className="flex min-w-0 flex-1 flex-col">
          <p className="text-label-md opacity-80">{t("badge")}</p>
          <h2 className="truncate font-heading text-title-md md:text-title-lg">{title}</h2>
        </div>
        <a
          href={`${file.url}?download=1`}
          aria-label={t("download")}
          className={`${iconButton} bg-surface-container md:w-auto md:gap-2 md:px-4 md:text-label-lg`}
        >
          <Download className="size-5" aria-hidden="true" />
          <span className="hidden md:inline">{t("download")}</span>
        </a>
        <button type="button" onClick={onClose} aria-label={t("close")} className={`${iconButton} bg-surface-bright`}>
          <X aria-hidden="true" />
        </button>
      </header>

      <div
        ref={scroller}
        tabIndex={0}
        aria-label={t("pages", { title })}
        className="relative min-h-0 flex-1 touch-pan-x touch-pan-y overflow-auto overscroll-contain bg-navy/40 outline-none"
      >
        {status.kind === "loading" && (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center" role="status">
            <BeeMascot className="size-16 motion-safe:animate-[bee-float_3s_ease-in-out_infinite]" />
            <p className="text-body-md">
              {status.progress === null ? t("loading") : t("loadingProgress", { percent: Math.round(status.progress * 100) })}
            </p>
            <div className="h-2 w-56 overflow-hidden rounded-full bg-surface-bright/20" aria-hidden="true">
              <div
                className={`h-full rounded-full bg-bumble-yellow transition-[width] duration-200 ${status.progress === null ? "w-1/3 animate-pulse" : ""}`}
                style={status.progress === null ? undefined : { width: `${Math.max(4, status.progress * 100)}%` }}
              />
            </div>
          </div>
        )}

        {status.kind === "error" && (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center" role="alert">
            <BeeMascot className="size-16" />
            <p className="max-w-sm font-heading text-title-lg text-balance">{t("errorTitle")}</p>
            <p className="max-w-sm text-body-md opacity-90">{t("errorText")}</p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setStatus({ kind: "loading", progress: null });
                  setAttempt((n) => n + 1);
                }}
                className={pillClass("primary")}
              >
                <RotateCcw className="size-5" aria-hidden="true" />
                {t("retry")}
              </button>
              <a href={`${file.url}?download=1`} className={pillClass("secondary")}>
                <Download className="size-5" aria-hidden="true" />
                {t("download")}
              </a>
            </div>
          </div>
        )}

        {status.kind === "ready" && doc && available > 0 && (
          <div className="flex w-max min-w-full justify-center p-4">
            <div ref={stack} className="flex origin-top flex-col" style={{ gap: PAGE_GAP }}>
              {Array.from({ length: pages }, (_, i) => (
                <PdfPage
                  key={i + 1}
                  doc={doc}
                  number={i + 1}
                  width={width}
                  ratio={ratio}
                  root={scroller}
                  onVisible={onVisible}
                  label={t("page", { current: i + 1, total: pages })}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {status.kind === "ready" && (
        <footer className="flex items-center justify-between gap-2 border-t border-surface-bright/15 px-3 py-2 md:justify-center md:gap-6 md:px-6">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => goTo(current - 1)}
              disabled={current <= 1}
              aria-label={t("previous")}
              className={`${iconButton} bg-surface-container`}
            >
              <ChevronUp aria-hidden="true" />
            </button>
            <p className="min-w-16 text-center text-label-lg tabular-nums" aria-live="polite">
              {t("counter", { current, total: pages })}
            </p>
            <button
              type="button"
              onClick={() => goTo(current + 1)}
              disabled={current >= pages}
              aria-label={t("next")}
              className={`${iconButton} bg-surface-container`}
            >
              <ChevronDown aria-hidden="true" />
            </button>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => changeZoom((z) => z / ZOOM_STEP)}
              disabled={zoom <= MIN_ZOOM}
              aria-label={t("zoomOut")}
              className={`${iconButton} bg-surface-container`}
            >
              <Minus aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => changeZoom(1)}
              aria-label={t("fit")}
              className="inline-flex min-h-11 min-w-16 items-center justify-center rounded-full px-2 text-label-lg tabular-nums hover:bg-surface-bright/10"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={() => changeZoom((z) => z * ZOOM_STEP)}
              disabled={zoom >= MAX_ZOOM}
              aria-label={t("zoomIn")}
              className={`${iconButton} bg-surface-container`}
            >
              <Plus aria-hidden="true" />
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}

export function PdfViewer({
  file,
  title,
  dialogRef,
  isOpen,
  onClose,
  onRequestClose,
}: {
  file: MediaDto;
  title: string;
  dialogRef: RefObject<HTMLDialogElement | null>;
  isOpen: boolean;
  onClose: () => void;
  onRequestClose: () => void;
}) {
  const t = useTranslations("Pdf");
  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-label={t("label", { title })}
      className="on-navy m-0 h-dvh max-h-none w-screen max-w-none flex-col bg-navy p-0 text-surface-bright backdrop:bg-navy open:flex"
    >
      {isOpen && <PdfDocument file={file} title={title} onClose={onRequestClose} />}
    </dialog>
  );
}
