"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { CategoryDto } from "@/lib/api-types";
import { useUpdateCategoryMutation } from "@/store/admin-api";
import { errorMessage, fieldErrors, type FieldErrors } from "../api-errors";
import { CategoryFields, readCategoryForm } from "./category-fields";

export function CategoryEditDialog({ category }: { category: CategoryDto }) {
  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [updateCategory, { isLoading }] = useUpdateCategoryMutation();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    try {
      await updateCategory({ id: category.id, body: readCategoryForm(event.currentTarget) }).unwrap();
      setOpen(false);
      toast.success("Category saved");
    } catch (error) {
      setErrors(fieldErrors(error));
      toast.error(errorMessage(error));
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setErrors({});
      }}
    >
      <DialogTrigger render={<Button variant="outline" className="h-9 px-3" />}>
        Edit<span className="sr-only"> {category.name}</span>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit category</DialogTitle>
          <DialogDescription>Changing the slug changes its address on the site.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="grid gap-4">
          <CategoryFields idPrefix={`category-${category.id}`} category={category} errors={errors} />
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
