import "server-only";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db, schema } from "@/db";
import { auth } from "@/lib/auth";
import { config } from "@/lib/config";

export type AdminUser = { id: string; name: string; email: string };

export class UnauthorizedError extends Error {
  constructor() {
    super("Unauthorized");
  }
}

export const getAdmin = cache(async (): Promise<AdminUser | null> => {
  const h = await headers();
  if (h.get("host")?.toLowerCase() !== config.adminHost) return null;
  const session = await auth.api.getSession({ headers: h });
  if (!session) return null;
  const row = await db.query.user.findFirst({ where: eq(schema.user.id, session.user.id) });
  if (!row || row.role !== "admin" || row.disabled) return null;
  return { id: row.id, name: row.name, email: row.email };
});

export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getAdmin();
  if (!admin) redirect("/login");
  return admin;
}

export async function assertAdmin(): Promise<AdminUser> {
  const admin = await getAdmin();
  if (!admin) throw new UnauthorizedError();
  return admin;
}
