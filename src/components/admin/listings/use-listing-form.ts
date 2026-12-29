import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { useUnsavedChangesWarning } from "@/hooks/use-unsaved-changes-warning";
import type { AdminListingDto } from "@/lib/api-types";
import { useCreateListingMutation, useUpdateListingMutation } from "@/store/admin-api";
import { errorMessage, errorStatus, fieldErrors, type FieldErrors } from "../api-errors";
import { toFormState, toListingInput, type ListingFormState, type UpdateForm } from "./form-state";
import { useListingMedia } from "./use-listing-media";

const serialize = (state: ListingFormState) => JSON.stringify(toListingInput(state));

export function useListingForm(listing?: AdminListingDto) {
  const router = useRouter();
  const [state, setState] = useState(() => toFormState(listing));
  const [baseline, setBaseline] = useState(() => serialize(state));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [createListing, creation] = useCreateListingMutation();
  const [updateListing, updating] = useUpdateListingMutation();
  const [created, setCreated] = useState(false);

  const update: UpdateForm = useCallback((updater) => {
    setState((current) => ({ ...current, ...updater(current) }));
  }, []);

  const media = useListingMedia(update);
  const isDirty = serialize(state) !== baseline;
  const isSaving = creation.isLoading || updating.isLoading || created;

  useUnsavedChangesWarning(!created && (isDirty || media.isUploading));

  async function save() {
    if (isSaving || media.isUploading) return;
    const body = toListingInput(state);
    setErrors({});
    try {
      const saved = listing
        ? await updateListing({ id: listing.id, body }).unwrap()
        : await createListing(body).unwrap();
      media.markSaved([...(body.imageIds ?? []), body.videoId, body.samplePdfId]);
      const next = toFormState(saved);
      setState(next);
      setBaseline(serialize(next));
      toast.success(listing ? "Changes saved" : "Listing created");
      if (!listing) {
        setCreated(true);
        router.replace(`/admin/listings/${saved.id}`);
      }
    } catch (error) {
      const message = errorMessage(error);
      const fields = fieldErrors(error);
      setErrors(errorStatus(error) === 409 ? { ...fields, slug: [message] } : fields);
      toast.error(message);
    }
  }

  return { state, update, errors, media, isDirty, isSaving, save };
}
