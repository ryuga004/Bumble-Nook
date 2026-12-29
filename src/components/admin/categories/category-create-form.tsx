"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
      toast.success("Category created");
    } catch (error) {
      setErrors(fieldErrors(error));
      toast.error(errorMessage(error));
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>New category</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-[1fr_1fr_6rem_auto]">
          <CategoryFields idPrefix="new-category" errors={errors} />
          <Button type="submit" disabled={isLoading} className="sm:mt-[1.375rem]">
            {isLoading ? "Adding…" : "Add"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
