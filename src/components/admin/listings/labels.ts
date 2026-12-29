import type { ListingStatus, ListingType } from "@/lib/validation";

export const TYPE_LABELS: Record<ListingType, string> = {
  book: "Book",
  printable: "Printable",
  digital: "Digital",
  physical: "Physical",
  bundle: "Bundle",
};

export const STATUS_LABELS: Record<ListingStatus, string> = {
  draft: "Draft",
  published: "Published",
  archived: "Archived",
};

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" });
}
