"use client";

import { UploadIcon } from "lucide-react";
import { useId, useState, type DragEvent } from "react";
import { cn } from "@/lib/utils";

type FileDropzoneProps = {
  label: string;
  hint: string;
  accept: readonly string[];
  multiple?: boolean;
  disabled?: boolean;
  onFiles: (files: File[]) => void;
};

export function FileDropzone({ label, hint, accept, multiple = false, disabled, onFiles }: FileDropzoneProps) {
  const id = useId();
  const [dragging, setDragging] = useState(false);

  function pick(list: FileList | null) {
    if (disabled || !list?.length) return;
    const files = Array.from(list);
    onFiles(multiple ? files : files.slice(0, 1));
  }

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    pick(event.dataTransfer.files);
  }

  return (
    <label
      htmlFor={id}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={cn(
        "flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border-2 border-dashed bg-muted/30 p-8 text-center text-sm transition-colors hover:bg-muted/60 has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
        dragging && "border-ring bg-muted",
        disabled && "cursor-not-allowed opacity-50",
      )}
    >
      <UploadIcon aria-hidden className="size-7 text-muted-foreground" />
      <span className="text-base font-medium">{label}</span>
      <span id={`${id}-hint`} className="text-xs text-muted-foreground">
        {hint}
      </span>
      <input
        id={id}
        type="file"
        className="sr-only"
        accept={accept.join(",")}
        multiple={multiple}
        disabled={disabled}
        aria-describedby={`${id}-hint`}
        onChange={(event) => {
          pick(event.target.files);
          event.target.value = "";
        }}
      />
    </label>
  );
}
