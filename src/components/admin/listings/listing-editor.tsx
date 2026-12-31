"use client";

import Link from "next/link";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetAdminListingQuery } from "@/store/admin-api";
import { errorStatus } from "../api-errors";
import { LoadError } from "../load-error";
import { ListingForm } from "./listing-form";

export function ListingEditor({ id }: { id: string }) {
  const { data, error, isFetching, refetch } = useGetAdminListingQuery(id, { refetchOnMountOrArgChange: true });
  const [ready, setReady] = useState(false);

  if (!ready && data && !isFetching) setReady(true);

  if (data && ready) return <ListingForm listing={data} />;

  if (error && !isFetching) {
    if (errorStatus(error) !== 404) return <LoadError error={error} onRetry={refetch} />;
    return (
      <div className="grid justify-items-center gap-3 rounded-xl border border-dashed bg-background py-14">
        <p className="text-lg font-semibold">Listing not found</p>
        <p className="text-muted-foreground">It may have been deleted.</p>
        <Link href="/admin/listings" className={buttonVariants({ variant: "outline" })}>
          Back to listings
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-6" aria-busy="true">
      <span className="sr-only">Loading listing</span>
      <div className="grid gap-2">
        <Skeleton className="h-5 w-28" />
        <Skeleton className="h-9 w-72" />
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid gap-6">
          <Skeleton className="h-80 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    </div>
  );
}
