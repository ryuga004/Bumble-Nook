import { Trash2Icon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { useFileUpload } from "@/hooks/use-file-upload";
import { FieldError } from "./field-error";
import { FileDropzone } from "./file-dropzone";
import { FormSection } from "./form-section";
import { formatBytes, type FormAsset } from "./form-state";
import { UploadList } from "./upload-list";

type SingleFileSectionProps = {
  title: string;
  hint: string;
  accept: readonly string[];
  asset: FormAsset | null;
  errors?: string[];
  upload: ReturnType<typeof useFileUpload>;
  onRemove: () => void;
  preview: (asset: FormAsset) => ReactNode;
};

export function SingleFileSection({
  title,
  hint,
  accept,
  asset,
  errors,
  upload,
  onRemove,
  preview,
}: SingleFileSectionProps) {
  return (
    <FormSection title={title} description="Optional.">
      {asset && (
        <div className="grid gap-3">
          {preview(asset)}
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="min-w-0 truncate">
              {asset.originalName}
              {asset.sizeBytes > 0 && (
                <span className="text-muted-foreground"> · {formatBytes(asset.sizeBytes)}</span>
              )}
            </span>
            <Button type="button" variant="destructive" size="sm" onClick={onRemove}>
              <Trash2Icon aria-hidden />
              Remove
              <span className="sr-only"> {title.toLowerCase()}</span>
            </Button>
          </div>
        </div>
      )}
      <FileDropzone
        label={asset ? `Replace ${title.toLowerCase()}` : `Add ${title.toLowerCase()}`}
        hint={hint}
        accept={accept}
        disabled={upload.isUploading}
        onFiles={upload.addFiles}
      />
      <UploadList items={upload.items} onDismiss={upload.dismiss} />
      <FieldError id={`${title}-error`} messages={errors} />
    </FormSection>
  );
}
