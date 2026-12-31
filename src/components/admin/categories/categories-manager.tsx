"use client";

import { SearchIcon, TagsIcon } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useGetAdminCategoriesQuery } from "@/store/admin-api";
import { LoadError } from "../load-error";
import { PageHeader } from "../page-header";
import { CategoryCreateForm } from "./category-create-form";
import { CategoryDeleteButton } from "./category-delete-button";
import { CategoryEditDialog } from "./category-edit-dialog";

export function CategoriesManager() {
  const { data, error, isError, refetch } = useGetAdminCategoriesQuery(undefined, { refetchOnMountOrArgChange: true });
  const [search, setSearch] = useState("");
  const query = useDeferredValue(search).trim().toLowerCase();
  const rows = data?.filter((c) => !query || c.name.toLowerCase().includes(query) || c.slug.includes(query)) ?? [];
  const unused = data?.filter((c) => c.listingCount === 0).length ?? 0;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader
        title="Categories"
        description="Group books by theme or activity. Categories with published books appear on the website."
      />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section aria-label="All categories" className="grid gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <SearchIcon
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                aria-label="Search categories"
                placeholder="Search categories…"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-11 bg-background pl-10 text-base"
              />
            </div>
            {data && (
              <p className="text-sm text-muted-foreground" aria-live="polite">
                {query ? `${rows.length} of ${data.length}` : data.length} categor{data.length === 1 ? "y" : "ies"}
                {unused > 0 && !query ? ` · ${unused} unused` : ""}
              </p>
            )}
          </div>

          {isError && !data ? (
            <LoadError error={error} onRetry={refetch} />
          ) : data && data.length === 0 ? (
            <div className="grid justify-items-center gap-2 rounded-xl border border-dashed bg-background px-6 py-14 text-center">
              <TagsIcon aria-hidden className="size-10 text-muted-foreground" />
              <p className="text-lg font-semibold">No categories yet</p>
              <p className="text-muted-foreground">Add your first category with the form.</p>
            </div>
          ) : data && rows.length === 0 ? (
            <p className="rounded-xl border border-dashed bg-background p-8 text-center text-muted-foreground">
              No categories match “{search.trim()}”.
            </p>
          ) : (
            <>
              <div className="hidden overflow-hidden rounded-xl border bg-background md:block">
                <Table>
                  <TableHeader className="bg-muted/50">
                    <TableRow>
                      <TableHead className="h-11 pl-4 text-xs font-semibold tracking-wide uppercase">Name</TableHead>
                      <TableHead className="h-11 text-xs font-semibold tracking-wide uppercase">Slug</TableHead>
                      <TableHead className="h-11 text-right text-xs font-semibold tracking-wide uppercase">Listings</TableHead>
                      <TableHead className="h-11 text-right text-xs font-semibold tracking-wide uppercase">Position</TableHead>
                      <TableHead className="h-11 pr-4 text-right">
                        <span className="sr-only">Actions</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {!data &&
                      Array.from({ length: 5 }, (_, row) => (
                        <TableRow key={row}>
                          <TableCell colSpan={5} className="px-4 py-3">
                            <Skeleton className="h-7 w-full" />
                          </TableCell>
                        </TableRow>
                      ))}
                    {rows.map((category) => (
                      <TableRow key={category.id}>
                        <TableCell className="max-w-72 py-3 pl-4 font-semibold whitespace-normal break-words">
                          {category.name}
                        </TableCell>
                        <TableCell className="max-w-48 truncate py-3 text-muted-foreground">{category.slug}</TableCell>
                        <TableCell className="py-3 text-right tabular-nums">
                          {category.listingCount === 0 ? (
                            <span className="text-muted-foreground">Unused</span>
                          ) : (
                            category.listingCount
                          )}
                        </TableCell>
                        <TableCell className="py-3 text-right tabular-nums">{category.position}</TableCell>
                        <TableCell className="py-3 pr-4">
                          <div className="flex justify-end gap-2">
                            <CategoryEditDialog category={category} />
                            <CategoryDeleteButton category={category} />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <ul className="grid gap-2 md:hidden">
                {!data &&
                  Array.from({ length: 4 }, (_, i) => (
                    <li key={i}>
                      <Skeleton className="h-20 w-full rounded-xl" />
                    </li>
                  ))}
                {rows.map((category) => (
                  <li key={category.id} className="grid gap-3 rounded-xl border bg-background p-4">
                    <div className="grid min-w-0 gap-0.5">
                      <span className="font-semibold break-words">{category.name}</span>
                      <span className="text-sm text-muted-foreground">
                        {category.listingCount === 0
                          ? "Unused"
                          : `${category.listingCount} listing${category.listingCount === 1 ? "" : "s"}`}{" "}
                        · Position {category.position}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <CategoryEditDialog category={category} />
                      <CategoryDeleteButton category={category} />
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
        <div className="lg:sticky lg:top-6">
          <CategoryCreateForm />
        </div>
      </div>
    </div>
  );
}
