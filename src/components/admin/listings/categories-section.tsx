import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetAdminCategoriesQuery } from "@/store/admin-api";
import type { FieldErrors } from "../api-errors";
import { FieldError } from "./field-error";
import { FormSection } from "./form-section";
import type { ListingFormState, UpdateForm } from "./form-state";

type SectionProps = { state: ListingFormState; update: UpdateForm; errors: FieldErrors };

export function CategoriesSection({ state, update, errors }: SectionProps) {
  const { data, isError, refetch } = useGetAdminCategoriesQuery();

  function toggle(id: string, checked: boolean) {
    update((current) => ({
      categoryIds: checked
        ? [...current.categoryIds, id]
        : current.categoryIds.filter((categoryId) => categoryId !== id),
    }));
  }

  return (
    <FormSection title="Categories">
      {!data && !isError && <Skeleton className="h-4 w-48" />}
      {!data && isError && (
        <p role="alert" className="text-sm text-destructive">
          Could not load categories.{" "}
          <Button type="button" variant="link" onClick={refetch}>
            Retry
          </Button>
        </p>
      )}
      {data?.length === 0 && <p className="text-sm text-muted-foreground">No categories yet.</p>}
      {data && data.length > 0 && (
        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="sr-only">Categories</legend>
          {data.map((category) => (
            <Label key={category.id}>
              <Checkbox
                checked={state.categoryIds.includes(category.id)}
                onCheckedChange={(checked) => toggle(category.id, checked)}
              />
              {category.name}
            </Label>
          ))}
        </fieldset>
      )}
      <FieldError id="categories-error" messages={errors.categoryIds} />
      <Link href="/admin/categories" className="w-fit text-sm underline underline-offset-4">
        Manage categories
      </Link>
    </FormSection>
  );
}
