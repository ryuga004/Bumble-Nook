import type { ReactNode } from "react";
import { AdminStoreProvider } from "@/components/admin/admin-store-provider";
import { AppShell } from "@/components/admin/layout/app-shell";
import { Toaster } from "@/components/ui/sonner";
import { requireAdmin } from "@/lib/admin";

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  return (
    <AdminStoreProvider>
      <AppShell email={admin.email}>{children}</AppShell>
      <Toaster theme="light" position="top-right" richColors closeButton />
    </AdminStoreProvider>
  );
}
