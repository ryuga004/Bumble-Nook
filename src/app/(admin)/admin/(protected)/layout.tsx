import type { ReactNode } from "react";
import { AdminStoreProvider } from "@/components/admin/admin-store-provider";
import { AppHeader } from "@/components/admin/layout/app-header";
import { Toaster } from "@/components/ui/sonner";
import { requireAdmin } from "@/lib/admin";

export default async function ProtectedLayout({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  return (
    <AdminStoreProvider>
      <div className="flex min-h-screen flex-col">
        <AppHeader email={admin.email} />
        <main id="content" className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-6 sm:px-6">
          {children}
        </main>
      </div>
      <Toaster theme="light" position="top-right" richColors closeButton />
    </AdminStoreProvider>
  );
}
