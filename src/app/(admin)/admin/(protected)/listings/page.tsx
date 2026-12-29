import type { Metadata } from "next";
import { ListingsTable } from "@/components/admin/listings/listings-table";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Listings" };

export default async function ListingsPage() {
  await requireAdmin();
  return <ListingsTable />;
}
