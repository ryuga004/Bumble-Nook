import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { getAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin/listings");
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <LoginForm />
    </main>
  );
}
