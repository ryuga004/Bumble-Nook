import { useCallback, useRef } from "react";
import { useFileUpload } from "@/hooks/use-file-upload";
import type { UploadedAssetDto } from "@/lib/api-types";
import { useDiscardUploadMutation } from "@/store/admin-api";
import type { UpdateForm } from "./form-state";

export function useListingMedia(update: UpdateForm) {
  const unsaved = useRef(new Set<string>());
  const [discardUpload] = useDiscardUploadMutation();

  const discard = useCallback(
    (id: string | undefined) => {
      if (id && unsaved.current.delete(id)) void discardUpload(id);
    },
    [discardUpload],
  );

  const addImage = useCallback(
    (asset: UploadedAssetDto) => {
      unsaved.current.add(asset.id);
      update((current) => ({ images: [...current.images, asset] }));
    },
    [update],
  );

  const setVideo = useCallback(
    (asset: UploadedAssetDto) => {
      unsaved.current.add(asset.id);
      update((current) => {
        discard(current.video?.id);
        return { video: asset };
      });
    },
    [update, discard],
  );

  const setSamplePdf = useCallback(
    (asset: UploadedAssetDto) => {
      unsaved.current.add(asset.id);
      update((current) => {
        discard(current.samplePdf?.id);
        return { samplePdf: asset };
      });
    },
    [update, discard],
  );

  const markSaved = useCallback((ids: (string | null | undefined)[]) => {
    for (const id of ids) if (id) unsaved.current.delete(id);
  }, []);

  const images = useFileUpload("image", addImage);
  const video = useFileUpload("video", setVideo);
  const samplePdf = useFileUpload("sample_pdf", setSamplePdf);

  return {
    images,
    video,
    samplePdf,
    discard,
    markSaved,
    isUploading: images.isUploading || video.isUploading || samplePdf.isUploading,
  };
}
