import type { Metadata } from "next";
import { Dashboard } from "@/components/admin/dashboard/dashboard";
import { requireAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Dashboard" };

export default async function AdminHome() {
  await requireAdmin();
  return <Dashboard />;
}
