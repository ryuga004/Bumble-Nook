import type { Metadata } from "next";
import { ListingForm } from "@/components/admin/listings/listing-form";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "New listing" };

export default async function NewListingPage() {
  await requireAdmin();
  return <ListingForm />;
}
