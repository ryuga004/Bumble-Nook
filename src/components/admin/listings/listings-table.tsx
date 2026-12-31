"use client";

import { BookOpenIcon, ChevronLeftIcon, ChevronRightIcon, PlusIcon, SearchXIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useGetAdminListingsQuery } from "@/store/admin-api";
import { useAdminDispatch, useAdminSelector } from "@/store/hooks";
import { resetListingQuery, setListingQuery } from "@/store/slices/admin-ui-slice";
import { LoadError } from "../load-error";
import { PageHeader } from "../page-header";
import { ListingCard, ListingRow } from "./listing-row";
import { ListingsToolbar } from "./listings-toolbar";
import { StatusTabs } from "./status-tabs";

const PAGE_SIZE = 20;
const columns = ["Cover", "Title", "Status", "Type", "Categories", "Age", "Updated", "Actions"];

function EmptyListings({ filtered, onClear }: { filtered: boolean; onClear: () => void }) {
  return (
    <div className="grid justify-items-center gap-3 rounded-xl border border-dashed bg-background px-6 py-14 text-center">
      {filtered ? (
        <SearchXIcon aria-hidden className="size-10 text-muted-foreground" />
      ) : (
        <BookOpenIcon aria-hidden className="size-10 text-muted-foreground" />
      )}
      <p className="text-lg font-semibold">{filtered ? "No listings match these filters" : "No listings yet"}</p>
      <p className="max-w-sm text-muted-foreground">
        {filtered ? "Try another search word, status or type." : "Add your first book with images and a buy link."}
      </p>
      {filtered ? (
        <Button variant="outline" size="lg" className="h-11 px-4" onClick={onClear}>
          Clear filters
        </Button>
      ) : (
        <Link href="/admin/listings/new" className={buttonVariants({ size: "lg", className: "h-11 px-4" })}>
          <PlusIcon aria-hidden />
          New listing
        </Link>
      )}
    </div>
  );
}

export function ListingsTable() {
  const dispatch = useAdminDispatch();
  const { q, status, type, page } = useAdminSelector((state) => state.adminUi.listingQuery);
  const { currentData, data, error, isError, isFetching, refetch } = useGetAdminListingsQuery(
    { q: q || undefined, status, type, page, limit: PAGE_SIZE },
    { refetchOnMountOrArgChange: true },
  );

  const shown = currentData ?? (isError ? undefined : data);
  const total = shown?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtered = Boolean(q || status || type);
  const [resetCount, setResetCount] = useState(0);
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  function clearFilters() {
    dispatch(resetListingQuery());
    setResetCount((count) => count + 1);
  }

  useEffect(() => {
    if (currentData && !isFetching && currentData.items.length === 0 && page > 1) {
      dispatch(setListingQuery({ page: Math.max(1, Math.ceil(currentData.total / PAGE_SIZE)) }));
    }
  }, [currentData, isFetching, page, dispatch]);

  const goTo = (next: number) => {
    dispatch(setListingQuery({ page: next }));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <PageHeader
        title="Listings"
        description="Every book and product in the catalogue. Only published listings appear on the website."
        actions={
          <Link href="/admin/listings/new" className={buttonVariants({ size: "lg", className: "h-11 px-4" })}>
            <PlusIcon aria-hidden />
            New listing
          </Link>
        }
      />

      <div className="grid gap-4">
        <StatusTabs />
        <ListingsToolbar key={resetCount} onClear={clearFilters} />
      </div>

      {isError && !shown ? (
        <LoadError error={error} onRetry={refetch} />
      ) : shown && shown.items.length === 0 ? (
        <EmptyListings filtered={filtered} onClear={clearFilters} />
      ) : (
        <div aria-busy={isFetching} className={isFetching && shown ? "opacity-70 transition-opacity" : "transition-opacity"}>
          <div className="hidden overflow-hidden rounded-xl border bg-background md:block">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  {columns.map((column) => (
                    <TableHead
                      key={column}
                      className={`h-11 text-xs font-semibold tracking-wide uppercase ${column === "Actions" ? "pr-4 text-right" : column === "Cover" ? "pl-4" : ""}`}
                    >
                      {column === "Cover" || column === "Actions" ? <span className="sr-only">{column}</span> : column}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {!shown &&
                  Array.from({ length: 6 }, (_, row) => (
                    <TableRow key={row}>
                      {columns.map((column) => (
                        <TableCell key={column} className="py-3">
                          <Skeleton className={column === "Cover" ? "h-16 w-12" : column === "Title" ? "h-5 w-48" : "h-5 w-16"} />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                {shown?.items.map((listing) => <ListingRow key={listing.id} listing={listing} />)}
              </TableBody>
            </Table>
          </div>

          <ul className="grid gap-3 md:hidden">
            {!shown &&
              Array.from({ length: 4 }, (_, i) => (
                <li key={i}>
                  <Skeleton className="h-32 w-full rounded-xl" />
                </li>
              ))}
            {shown?.items.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
          </ul>
        </div>
      )}

      {shown && total > 0 && (
        <nav aria-label="Pagination" className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
          <p className="text-muted-foreground" aria-live="polite">
            Showing <span className="font-medium text-foreground tabular-nums">{from}–{to}</span> of{" "}
            <span className="font-medium text-foreground tabular-nums">{total}</span>
          </p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="lg" className="h-10 px-3" disabled={page <= 1} onClick={() => goTo(page - 1)}>
              <ChevronLeftIcon aria-hidden />
              Previous
            </Button>
            <span className="px-2 text-sm text-muted-foreground tabular-nums">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="lg"
              className="h-10 px-3"
              disabled={page >= totalPages}
              onClick={() => goTo(page + 1)}
            >
              Next
              <ChevronRightIcon aria-hidden />
            </Button>
          </div>
        </nav>
      )}
    </div>
  );
}
