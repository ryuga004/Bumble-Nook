import { ArrowLeftIcon, ExternalLinkIcon } from "lucide-react";
import Link from "next/link";
import type { AdminListingDto } from "@/lib/api-types";
import { formatDate } from "./labels";
import { StatusBadge } from "./status-badge";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export function ListingHeader({ listing }: { listing?: AdminListingDto }) {
  return (
    <header className="grid gap-2">
      <Link href="/listings" className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:underline">
        <ArrowLeftIcon aria-hidden className="size-4" />
        Listings
      </Link>
      <h1 className="text-xl font-semibold break-words">{listing ? listing.title : "New listing"}</h1>
      {listing && (
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <StatusBadge status={listing.status} />
          {listing.publishedAt && <span>Published {formatDate(listing.publishedAt)}</span>}
          {listing.status === "published" && (
            <a
              href={`${siteUrl}/books/${listing.slug}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 underline underline-offset-4"
            >
              View on site
              <ExternalLinkIcon aria-hidden className="size-3.5" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          )}
        </div>
      )}
    </header>
  );
}
