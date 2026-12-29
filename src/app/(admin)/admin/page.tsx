import { requireAdmin } from "@/lib/admin";

export default async function AdminHome() {
  const admin = await requireAdmin();
  return (
    <main className="p-6">
      <h1 className="text-xl font-semibold">Admin</h1>
      <p className="text-muted-foreground">Signed in as {admin.email}. Admin screens come next.</p>
    </main>
  );
}
