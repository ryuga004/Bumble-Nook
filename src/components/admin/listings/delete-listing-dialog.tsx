"use client";

import { toast } from "sonner";
import { useDeleteListingMutation } from "@/store/admin-api";
import { errorMessage } from "../api-errors";
import { ConfirmDialog } from "../confirm-dialog";

type DeleteListingDialogProps = {
  id: string;
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
};

export function DeleteListingDialog({ id, title, open, onOpenChange, onDeleted }: DeleteListingDialogProps) {
  const [deleteListing, { isLoading }] = useDeleteListingMutation();

  async function confirm() {
    try {
      await deleteListing(id).unwrap();
      toast.success("Listing deleted");
      onOpenChange(false);
      onDeleted?.();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Delete “${title}”?`}
      description="This also deletes its files. This cannot be undone."
      confirmLabel="Delete"
      pending={isLoading}
      onConfirm={confirm}
    />
  );
}
