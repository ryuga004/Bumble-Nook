import { PencilIcon } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatAgeRange } from "@/lib/age";
import type { AdminListingRowDto } from "@/lib/api-types";
import { CategoryChips } from "./category-chips";
import { formatDate, TYPE_LABELS } from "./labels";
import { ListingCover } from "./listing-cover";
import { ListingRowActions } from "./listing-row-actions";
import { StatusBadge } from "./status-badge";

export function ListingRow({ listing }: { listing: AdminListingRowDto }) {
  const age = formatAgeRange(listing.ageMinMonths, listing.ageMaxMonths);
  return (
    <TableRow className="group">
      <TableCell className="w-16 py-3 pl-4">
        <ListingCover cover={listing.cover} className="h-16 w-12" />
      </TableCell>
      <TableCell className="min-w-56 py-3 whitespace-normal">
        <Link
          href={`/admin/listings/${listing.id}`}
          className="line-clamp-2 rounded-sm text-[0.95rem] font-semibold underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {listing.title}
        </Link>
        <span className="mt-0.5 block truncate text-xs text-muted-foreground">/{listing.slug}</span>
      </TableCell>
      <TableCell className="py-3">
        <StatusBadge status={listing.status} />
      </TableCell>
      <TableCell className="py-3">{TYPE_LABELS[listing.type]}</TableCell>
      <TableCell className="max-w-64 min-w-40 py-3 whitespace-normal">
        <CategoryChips categories={listing.categories} />
      </TableCell>
      <TableCell className="py-3">{age ? `Ages ${age}` : <span className="text-muted-foreground">—</span>}</TableCell>
      <TableCell className="py-3 text-muted-foreground">{formatDate(listing.updatedAt)}</TableCell>
      <TableCell className="py-3 pr-4">
        <div className="flex items-center justify-end gap-1">
          <Link
            href={`/admin/listings/${listing.id}`}
            className={buttonVariants({ variant: "outline", className: "h-9 px-3" })}
            aria-label={`Edit ${listing.title}`}
          >
            <PencilIcon aria-hidden />
            Edit
          </Link>
          <ListingRowActions listing={listing} />
        </div>
      </TableCell>
    </TableRow>
  );
}

export function ListingCard({ listing }: { listing: AdminListingRowDto }) {
  const age = formatAgeRange(listing.ageMinMonths, listing.ageMaxMonths);
  return (
    <li className="relative flex gap-4 rounded-xl border bg-background p-3">
      <ListingCover cover={listing.cover} className="h-24 w-18" />
      <div className="grid min-w-0 flex-1 content-start gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/admin/listings/${listing.id}`}
            className="line-clamp-2 font-semibold outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
          >
            {listing.title}
          </Link>
          <div className="relative z-10 -mt-1 -mr-1">
            <ListingRowActions listing={listing} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={listing.status} />
          <span className="text-sm text-muted-foreground">
            {TYPE_LABELS[listing.type]}
            {age ? ` · Ages ${age}` : ""}
          </span>
        </div>
        <CategoryChips categories={listing.categories} max={2} />
        <span className="text-xs text-muted-foreground">Updated {formatDate(listing.updatedAt)}</span>
      </div>
    </li>
  );
}
