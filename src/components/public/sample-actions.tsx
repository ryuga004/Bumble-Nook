"use client";

import { BookOpen, Download } from "lucide-react";
import { useTranslations } from "next-intl";
import { useDialog } from "@/hooks/use-dialog";
import type { MediaDto } from "@/lib/api-types";
import { PdfViewer } from "./pdf-viewer";
import { pillClass } from "./pill";

function formatSize(bytes: number) {
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function SampleActions({
  file,
  title,
  variant = "secondary",
  className = "",
}: {
  file: MediaDto;
  title: string;
  variant?: "primary" | "secondary";
  className?: string;
}) {
  const t = useTranslations("Pdf");
  const { ref, isOpen, open, close, onClose } = useDialog();
  return (
    <div className={`flex flex-col gap-2 md:flex-row md:flex-wrap md:items-center md:gap-4 ${className}`}>
      <button type="button" onClick={(event) => open(event.currentTarget)} className={pillClass(variant)}>
        <BookOpen className="size-5 shrink-0" aria-hidden="true" />
        {t("preview")}
      </button>
      <a
        href={`${file.url}?download=1`}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-4 text-label-lg underline-offset-4 hover:underline"
      >
        <Download className="size-5 shrink-0" aria-hidden="true" />
        {t("downloadWithSize", { size: formatSize(file.sizeBytes) })}
      </a>
      <PdfViewer file={file} title={title} dialogRef={ref} isOpen={isOpen} onClose={onClose} onRequestClose={close} />
    </div>
  );
}
