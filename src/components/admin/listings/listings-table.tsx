"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useGetAdminListingsQuery } from "@/store/admin-api";
import { useAdminDispatch, useAdminSelector } from "@/store/hooks";
import { resetListingQuery, setListingQuery } from "@/store/slices/admin-ui-slice";
import { LoadError } from "../load-error";
import { ListingRow } from "./listing-row";
import { ListingsToolbar } from "./listings-toolbar";

const PAGE_SIZE = 20;
const columns = ["Cover", "Title", "Type", "Categories", "Age", "Status", "Updated", "Actions"];

export function ListingsTable() {
  const dispatch = useAdminDispatch();
  const { q, status, type, page } = useAdminSelector((state) => state.adminUi.listingQuery);
  const { currentData, data, error, isError, isFetching, refetch } = useGetAdminListingsQuery(
    { q: q || undefined, status, type, page, limit: PAGE_SIZE },
    { refetchOnMountOrArgChange: true },
  );

  const shown = currentData ?? (isError ? undefined : data);
  const totalPages = shown ? Math.max(1, Math.ceil(shown.total / PAGE_SIZE)) : 1;
  const filtered = Boolean(q || status || type);
  const [resetCount, setResetCount] = useState(0);

  function clearFilters() {
    dispatch(resetListingQuery());
    setResetCount((count) => count + 1);
  }

  useEffect(() => {
    if (currentData && !isFetching && currentData.items.length === 0 && page > 1) {
      dispatch(setListingQuery({ page: Math.max(1, Math.ceil(currentData.total / PAGE_SIZE)) }));
    }
  }, [currentData, isFetching, page, dispatch]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <h1 className="text-xl font-semibold">Listings</h1>
      <ListingsToolbar key={resetCount} />
      {isError && !shown ? (
        <LoadError error={error} onRetry={refetch} />
      ) : (
        <div className="rounded-xl border" aria-busy={isFetching}>
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((column) => (
                  <TableHead key={column} className={column === "Actions" ? "text-right" : undefined}>
                    {column === "Cover" || column === "Actions" ? <span className="sr-only">{column}</span> : column}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {!shown &&
                Array.from({ length: 5 }, (_, row) => (
                  <TableRow key={row}>
                    {columns.map((column) => (
                      <TableCell key={column}>
                        <Skeleton className={column === "Cover" ? "h-12 w-10" : "h-4 w-16"} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              {shown?.items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={columns.length} className="py-10 text-center text-muted-foreground">
                    <p>{filtered ? "No listings match these filters." : "No listings yet."}</p>
                    {filtered && (
                      <Button variant="link" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              )}
              {shown?.items.map((listing) => <ListingRow key={listing.id} listing={listing} />)}
            </TableBody>
          </Table>
        </div>
      )}
      {shown && shown.total > 0 && (
        <nav aria-label="Pagination" className="flex items-center justify-end gap-3">
          <p className="mr-auto text-sm text-muted-foreground" aria-live="polite">
            Page {page} of {totalPages}
          </p>
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => dispatch(setListingQuery({ page: page - 1 }))}>
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages}
            onClick={() => dispatch(setListingQuery({ page: page + 1 }))}
          >
            Next
          </Button>
        </nav>
      )}
    </div>
  );
}
