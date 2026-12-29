"use client";

import { ExternalLinkIcon } from "lucide-react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import type { AdminListingDto } from "@/lib/api-types";
import { UPLOAD_RULES } from "@/lib/validation";
import { AgeSection } from "./age-section";
import { BasicsSection } from "./basics-section";
import { CategoriesSection } from "./categories-section";
import { ImagesSection } from "./images-section";
import { LinksSection } from "./links-section";
import { ListingHeader } from "./listing-header";
import { ListingStatusActions } from "./listing-status-actions";
import { SingleFileSection } from "./single-file-section";
import { useListingForm } from "./use-listing-form";

export function ListingForm({ listing }: { listing?: AdminListingDto }) {
  const { state, update, errors, media, isDirty, isSaving, save } = useListingForm(listing);

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void save();
  }

  const sectionProps = { state, update, errors };

  return (
    <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)] gap-4">
      <ListingHeader listing={listing} />
      <form onSubmit={onSubmit} className="grid grid-cols-[minmax(0,1fr)] gap-4">
        <div inert={isSaving} className="grid grid-cols-[minmax(0,1fr)] gap-4">
          <BasicsSection {...sectionProps} />
          <AgeSection {...sectionProps} />
          <CategoriesSection {...sectionProps} />
          <LinksSection {...sectionProps} />
          <ImagesSection
            {...sectionProps}
            upload={media.images}
            onRemove={(id) => {
              update((current) => ({ images: current.images.filter((image) => image.id !== id) }));
              media.discard(id);
            }}
          />
          <SingleFileSection
            title="Video"
            hint="MP4 or WebM, up to 100 MB."
            accept={UPLOAD_RULES.video.types}
            asset={state.video}
            errors={errors.videoId}
            upload={media.video}
            onRemove={() => {
              media.discard(state.video?.id);
              update(() => ({ video: null }));
            }}
            preview={(asset) => (
              <video controls preload="metadata" src={asset.url} className="max-h-80 w-full rounded-md bg-muted" />
            )}
          />
          <SingleFileSection
            title="Sample PDF"
            hint="PDF, up to 10 MB."
            accept={UPLOAD_RULES.sample_pdf.types}
            asset={state.samplePdf}
            errors={errors.samplePdfId}
            upload={media.samplePdf}
            onRemove={() => {
              media.discard(state.samplePdf?.id);
              update(() => ({ samplePdf: null }));
            }}
            preview={(asset) => (
              <a
                href={asset.url}
                target="_blank"
                rel="noreferrer"
                className="flex w-fit items-center gap-1 text-sm underline underline-offset-4"
              >
                Open PDF
                <ExternalLinkIcon aria-hidden className="size-3.5" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
          />
        </div>
        <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-2 border-t bg-background px-4 py-3 sm:mx-0 sm:px-0">
          <Button type="submit" disabled={isSaving || media.isUploading}>
            {isSaving ? "Saving…" : listing ? "Save changes" : "Create listing"}
          </Button>
          {listing && <ListingStatusActions listing={listing} disabled={isSaving || isDirty || media.isUploading} />}
          <p className="w-full text-xs text-muted-foreground empty:hidden sm:ml-auto sm:w-auto" aria-live="polite">
            {media.isUploading
              ? "Uploading files…"
              : isDirty && listing
                ? "Unsaved changes. Save before changing status."
                : null}
          </p>
        </div>
      </form>
    </div>
  );
}
