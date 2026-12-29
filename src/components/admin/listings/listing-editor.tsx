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
      <div className="grid justify-items-center gap-3 py-10">
        <p>Listing not found.</p>
        <Link href="/admin/listings" className={buttonVariants({ variant: "outline" })}>
          Back to listings
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-3xl gap-4" aria-busy="true">
      <span className="sr-only">Loading listing</span>
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-64 w-full rounded-xl" />
      <Skeleton className="h-32 w-full rounded-xl" />
    </div>
  );
}
