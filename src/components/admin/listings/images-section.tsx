import { ArrowLeftIcon, ArrowRightIcon, StarIcon, Trash2Icon } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { useFileUpload } from "@/hooks/use-file-upload";
import { UPLOAD_RULES } from "@/lib/validation";
import type { FieldErrors } from "../api-errors";
import { FieldError } from "./field-error";
import { FileDropzone } from "./file-dropzone";
import { FormSection } from "./form-section";
import { move, type ListingFormState, type UpdateForm } from "./form-state";
import { ReorderButton } from "./reorder-button";
import { UploadList } from "./upload-list";

export const MAX_IMAGES = 20;

type ImagesSectionProps = {
  state: ListingFormState;
  update: UpdateForm;
  errors: FieldErrors;
  upload: ReturnType<typeof useFileUpload>;
  onRemove: (id: string) => void;
};

export function ImagesSection({ state, update, errors, upload, onRemove }: ImagesSectionProps) {
  const room = MAX_IMAGES - state.images.length - upload.pendingCount;
  return (
    <FormSection title="Images" description="The first image is the cover. At least one is needed to publish.">
      <FileDropzone
        label="Drop images here or browse"
        hint={`JPEG, PNG or WebP, up to 5 MB each. ${Math.max(0, room)} more allowed.`}
        accept={UPLOAD_RULES.image.types}
        multiple
        disabled={room <= 0}
        onFiles={(files) => {
          if (files.length > room) toast.error(`Only ${room} more image${room === 1 ? "" : "s"} can be added`);
          upload.addFiles(files.slice(0, room));
        }}
      />
      <UploadList items={upload.items} onDismiss={upload.dismiss} />
      {state.images.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {state.images.map((image, index) => (
            <li key={image.id} className="grid gap-2 rounded-lg border p-2">
              <div className="relative">
                <Image
                  src={image.url}
                  alt={image.originalName}
                  width={240}
                  height={240}
                  unoptimized
                  className="aspect-square w-full rounded-md bg-muted object-contain"
                />
                {index === 0 && <Badge className="absolute top-1 left-1">Cover</Badge>}
              </div>
              <div className="flex flex-wrap justify-center gap-1">
                <ReorderButton
                  aria-label={`Move image ${index + 1} left`}
                  disabled={index === 0}
                  onClick={() => update((current) => ({ images: move(current.images, index, -1) }))}
                >
                  <ArrowLeftIcon aria-hidden />
                </ReorderButton>
                <ReorderButton
                  aria-label={`Move image ${index + 1} right`}
                  disabled={index === state.images.length - 1}
                  onClick={() => update((current) => ({ images: move(current.images, index, 1) }))}
                >
                  <ArrowRightIcon aria-hidden />
                </ReorderButton>
                <ReorderButton
                  aria-label={`Make image ${index + 1} the cover`}
                  title="Make cover"
                  disabled={index === 0}
                  onClick={() => update((current) => ({ images: move(current.images, index, -index) }))}
                >
                  <StarIcon aria-hidden />
                </ReorderButton>
                <Button
                  type="button"
                  variant="destructive"
                  size="icon-sm"
                  aria-label={`Remove image ${index + 1}`}
                  onClick={() => onRemove(image.id)}
                >
                  <Trash2Icon aria-hidden />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <FieldError id="images-error" messages={errors.imageIds} />
    </FormSection>
  );
}
