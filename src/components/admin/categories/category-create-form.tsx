"use client";

import { PlusIcon } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCreateCategoryMutation } from "@/store/admin-api";
import { errorMessage, fieldErrors, type FieldErrors } from "../api-errors";
import { CategoryFields, readCategoryForm } from "./category-fields";

export function CategoryCreateForm() {
  const [createCategory, { isLoading }] = useCreateCategoryMutation();
  const [errors, setErrors] = useState<FieldErrors>({});

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setErrors({});
    try {
      await createCategory(readCategoryForm(form)).unwrap();
      form.reset();
      (form.elements.namedItem("name") as HTMLInputElement | null)?.focus();
      toast.success("Category created");
    } catch (error) {
      setErrors(fieldErrors(error));
      toast.error(errorMessage(error));
    }
  }

  return (
    <section aria-labelledby="new-category-heading" className="grid gap-4 rounded-xl border bg-background p-5">
      <div className="grid gap-1">
        <h2 id="new-category-heading" className="text-lg font-semibold">
          Add a category
        </h2>
        <p className="text-sm text-muted-foreground">
          The slug is made from the name if you leave it empty. Lower positions show first.
        </p>
      </div>
      <form onSubmit={onSubmit} className="grid gap-4">
        <CategoryFields idPrefix="new-category" errors={errors} />
        <Button type="submit" size="lg" className="h-11 text-[0.95rem]" disabled={isLoading}>
          <PlusIcon aria-hidden />
          {isLoading ? "Adding…" : "Add category"}
        </Button>
      </form>
    </section>
  );
}
