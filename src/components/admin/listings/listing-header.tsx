import { ArrowLeftIcon, ExternalLinkIcon } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import type { AdminListingDto } from "@/lib/api-types";
import { PageHeader } from "../page-header";
import { formatDate } from "./labels";
import { StatusBadge } from "./status-badge";

export function ListingHeader({ listing }: { listing?: AdminListingDto }) {
  return (
    <PageHeader
      eyebrow={
        <Link
          href="/admin/listings"
          className="flex w-fit items-center gap-1.5 rounded-sm text-sm font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ArrowLeftIcon aria-hidden className="size-4" />
          All listings
        </Link>
      }
      title={listing ? listing.title : "New listing"}
      description={
        listing ? (
          <span className="flex flex-wrap items-center gap-3">
            <StatusBadge status={listing.status} />
            <span>Updated {formatDate(listing.updatedAt)}</span>
            {listing.publishedAt && <span>Published {formatDate(listing.publishedAt)}</span>}
          </span>
        ) : (
          "Fill in the details, add images and at least one buy link, then publish."
        )
      }
      actions={
        listing?.status === "published" && (
          <a
            href={`/books/${listing.slug}`}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({ variant: "outline", size: "lg", className: "h-11 px-4" })}
          >
            <ExternalLinkIcon aria-hidden />
            View on website
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )
      }
    />
  );
}
