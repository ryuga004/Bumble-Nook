"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useGetAdminCategoriesQuery } from "@/store/admin-api";
import { LoadError } from "../load-error";
import { CategoryCreateForm } from "./category-create-form";
import { CategoryDeleteButton } from "./category-delete-button";
import { CategoryEditDialog } from "./category-edit-dialog";

export function CategoriesManager() {
  const { data, error, isError, refetch } = useGetAdminCategoriesQuery(undefined, { refetchOnMountOrArgChange: true });

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <h1 className="text-xl font-semibold">Categories</h1>
      <CategoryCreateForm />
      {isError && !data ? (
        <LoadError error={error} onRetry={refetch} />
      ) : (
        <div className="rounded-xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Position</TableHead>
                <TableHead className="text-right">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!data &&
                Array.from({ length: 3 }, (_, row) => (
                  <TableRow key={row}>
                    <TableCell colSpan={4}>
                      <Skeleton className="h-6 w-full" />
                    </TableCell>
                  </TableRow>
                ))}
              {data?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="py-10 text-center text-muted-foreground">
                    No categories yet.
                  </TableCell>
                </TableRow>
              )}
              {data?.map((category) => (
                <TableRow key={category.id}>
                  <TableCell className="font-medium">{category.name}</TableCell>
                  <TableCell>{category.slug}</TableCell>
                  <TableCell>{category.position}</TableCell>
                  <TableCell>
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
      )}
    </div>
  );
}
