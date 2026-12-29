import type { Metadata } from "next";
import { CategoriesManager } from "@/components/admin/categories/categories-manager";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  await requireAdmin();
  return <CategoriesManager />;
}
