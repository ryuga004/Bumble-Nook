"use client";

import { ExternalLinkIcon, SaveIcon } from "lucide-react";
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
import { PublishChecklist } from "./publish-checklist";
import { StatusBadge } from "./status-badge";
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
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <ListingHeader listing={listing} />
      <form
        onSubmit={onSubmit}
        className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]"
      >
        <div inert={isSaving} className="grid grid-cols-[minmax(0,1fr)] gap-6">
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
        <aside className="grid gap-4 lg:sticky lg:top-6 lg:order-none">
          <div className="grid gap-4 rounded-xl border bg-background p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">Publishing</h2>
              {listing && <StatusBadge status={listing.status} />}
            </div>
            <PublishChecklist state={state} />
            <Button type="submit" size="lg" className="hidden h-11 w-full text-[0.95rem] lg:inline-flex" disabled={isSaving || media.isUploading}>
              <SaveIcon aria-hidden />
              {isSaving ? "Saving…" : listing ? "Save changes" : "Create listing"}
            </Button>
            <p className="text-sm text-muted-foreground empty:hidden" aria-live="polite">
              {media.isUploading
                ? "Uploading files…"
                : isDirty && listing
                  ? "You have unsaved changes. Save before changing the status."
                  : !listing
                    ? "Create the listing first. It starts as a draft."
                    : null}
            </p>
            {listing && (
              <div className="grid gap-2 border-t pt-4">
                <ListingStatusActions listing={listing} disabled={isSaving || isDirty || media.isUploading} />
              </div>
            )}
          </div>
        </aside>
        <div className="sticky bottom-0 z-10 -mx-4 flex items-center gap-3 border-t bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:hidden">
          <Button type="submit" size="lg" className="h-11 flex-1 text-[0.95rem]" disabled={isSaving || media.isUploading}>
            <SaveIcon aria-hidden />
            {isSaving ? "Saving…" : listing ? "Save changes" : "Create listing"}
          </Button>
          {isDirty && <span className="text-sm text-amber-700">Unsaved</span>}
        </div>
      </form>
    </div>
  );
}
