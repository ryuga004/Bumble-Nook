"use client";

import { SearchIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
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
  const [search, setSearch] = useState("");
  const query = useDeferredValue(search).trim().toLowerCase();

  function toggle(id: string, checked: boolean) {
    update((current) => ({
      categoryIds: checked
        ? [...current.categoryIds, id]
        : current.categoryIds.filter((categoryId) => categoryId !== id),
    }));
  }

  const selected = data?.filter((c) => state.categoryIds.includes(c.id)) ?? [];
  const matches = data?.filter((c) => !query || c.name.toLowerCase().includes(query)) ?? [];

  return (
    <FormSection
      title="Categories"
      description="Pick every category that fits. Books are shown under each one on the website."
    >
      {!data && !isError && <Skeleton className="h-40 w-full" />}
      {!data && isError && (
        <p role="alert" className="text-sm text-destructive">
          Could not load categories.{" "}
          <Button type="button" variant="link" onClick={refetch}>
            Retry
          </Button>
        </p>
      )}
      {data?.length === 0 && (
        <p className="text-muted-foreground">
          No categories yet.{" "}
          <Link href="/admin/categories" className="font-medium underline underline-offset-4">
            Create one
          </Link>
        </p>
      )}
      {data && data.length > 0 && (
        <div className="grid gap-3">
          <div className="flex min-h-9 flex-wrap items-center gap-1.5" aria-live="polite">
            {selected.length === 0 ? (
              <span className="text-sm text-muted-foreground">No categories selected</span>
            ) : (
              <>
                <span className="mr-1 text-sm font-medium">{selected.length} selected:</span>
                {selected.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggle(c.id, false)}
                    className="inline-flex h-8 max-w-56 items-center gap-1 rounded-full bg-primary px-3 text-sm text-primary-foreground hover:bg-primary/85"
                  >
                    <span className="truncate">{c.name}</span>
                    <XIcon aria-hidden className="size-3.5 shrink-0" />
                    <span className="sr-only">Remove</span>
                  </button>
                ))}
              </>
            )}
          </div>
          {data.length > 8 && (
            <div className="relative">
              <SearchIcon
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                aria-label="Search categories"
                placeholder={`Search ${data.length} categories…`}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-10 pl-9"
              />
            </div>
          )}
          <fieldset className="max-h-80 overflow-y-auto rounded-lg border p-2">
            <legend className="sr-only">Categories</legend>
            {matches.length === 0 ? (
              <p className="p-3 text-sm text-muted-foreground">No categories match “{search.trim()}”.</p>
            ) : (
              <div className="grid gap-0.5 sm:grid-cols-2">
                {matches.map((category) => (
                  <Label
                    key={category.id}
                    className="min-h-10 cursor-pointer rounded-md px-2 py-2 leading-snug font-normal hover:bg-muted"
                  >
                    <Checkbox
                      checked={state.categoryIds.includes(category.id)}
                      onCheckedChange={(checked) => toggle(category.id, checked)}
                    />
                    <span className="min-w-0 break-words">{category.name}</span>
                  </Label>
                ))}
              </div>
            )}
          </fieldset>
        </div>
      )}
      <FieldError id="categories-error" messages={errors.categoryIds} />
      <Link href="/admin/categories" className="w-fit text-sm font-medium underline underline-offset-4">
        Manage categories
      </Link>
    </FormSection>
  );
}
