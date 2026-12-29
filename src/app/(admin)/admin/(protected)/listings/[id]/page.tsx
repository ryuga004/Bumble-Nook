import type { Metadata } from "next";
import { ListingEditor } from "@/components/admin/listings/listing-editor";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Edit listing" };

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  return <ListingEditor key={id} id={id} />;
}
