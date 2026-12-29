"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { CategoryDto } from "@/lib/api-types";
import { useDeleteCategoryMutation } from "@/store/admin-api";
import { errorMessage } from "../api-errors";
import { ConfirmDialog } from "../confirm-dialog";

export function CategoryDeleteButton({ category }: { category: CategoryDto }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteCategory, { isLoading }] = useDeleteCategoryMutation();

  async function confirm() {
    setError(null);
    try {
      await deleteCategory(category.id).unwrap();
      setOpen(false);
      toast.success("Category deleted");
    } catch (caught) {
      setError(errorMessage(caught));
      toast.error(errorMessage(caught));
    }
  }

  return (
    <>
      <Button
        variant="destructive"
        size="sm"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
      >
        Delete<span className="sr-only"> {category.name}</span>
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={`Delete “${category.name}”?`}
        description="This cannot be undone."
        confirmLabel="Delete"
        pending={isLoading}
        error={error}
        onConfirm={confirm}
      />
    </>
  );
}
