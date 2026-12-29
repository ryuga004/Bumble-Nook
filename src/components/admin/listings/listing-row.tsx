import Image from "next/image";
import Link from "next/link";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatAgeRange } from "@/lib/age";
import type { AdminListingRowDto } from "@/lib/api-types";
import { formatDate, TYPE_LABELS } from "./labels";
import { ListingRowActions } from "./listing-row-actions";
import { StatusBadge } from "./status-badge";

export function ListingRow({ listing }: { listing: AdminListingRowDto }) {
  const age = formatAgeRange(listing.ageMinMonths, listing.ageMaxMonths);
  return (
    <TableRow>
      <TableCell>
        {listing.cover ? (
          <Image
            src={listing.cover.url}
            alt=""
            width={40}
            height={48}
            unoptimized
            className="h-12 w-10 rounded-md border object-cover"
          />
        ) : (
          <div aria-hidden className="h-12 w-10 rounded-md border bg-muted" />
        )}
      </TableCell>
      <TableCell className="min-w-48 whitespace-normal">
        <Link
          href={`/admin/listings/${listing.id}`}
          className="rounded-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {listing.title}
        </Link>
      </TableCell>
      <TableCell>{TYPE_LABELS[listing.type]}</TableCell>
      <TableCell className="min-w-32 whitespace-normal">
        {listing.categories.map((c) => c.name).join(", ") || "—"}
      </TableCell>
      <TableCell>{age ? `Ages ${age}` : "—"}</TableCell>
      <TableCell>
        <StatusBadge status={listing.status} />
      </TableCell>
      <TableCell>{formatDate(listing.updatedAt)}</TableCell>
      <TableCell className="text-right">
        <ListingRowActions listing={listing} />
      </TableCell>
    </TableRow>
  );
}
