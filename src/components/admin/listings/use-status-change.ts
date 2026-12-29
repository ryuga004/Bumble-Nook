import { toast } from "sonner";
import type { ListingStatus } from "@/lib/validation";
import { useSetListingStatusMutation } from "@/store/admin-api";
import { errorMessage } from "../api-errors";

const messages: Record<ListingStatus, string> = {
  published: "Listing published",
  draft: "Listing moved to draft",
  archived: "Listing archived",
};

export function useStatusChange() {
  const [setStatus, { isLoading }] = useSetListingStatusMutation();

  async function changeStatus(id: string, status: ListingStatus) {
    try {
      await setStatus({ id, status }).unwrap();
      toast.success(messages[status]);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return { changeStatus, isChangingStatus: isLoading };
}
