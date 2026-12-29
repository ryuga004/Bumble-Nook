import "dotenv/config";
import { randomUUID } from "node:crypto";
import { hashPassword } from "better-auth/crypto";
import { and, eq } from "drizzle-orm";
import { closeDb, db, schema } from "../src/db";

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "Admin";
  if (!email || !password) throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set");
  if (password.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters");

  const hash = await hashPassword(password);
  const existing = await db.query.user.findFirst({ where: eq(schema.user.email, email) });

  if (existing) {
    await db.update(schema.user).set({ role: "admin", disabled: false, name }).where(eq(schema.user.id, existing.id));
    const updated = await db
      .update(schema.account)
      .set({ password: hash })
      .where(and(eq(schema.account.userId, existing.id), eq(schema.account.providerId, "credential")))
      .returning({ id: schema.account.id });
    if (updated.length === 0) {
      await db.insert(schema.account).values({
        id: randomUUID(),
        accountId: existing.id,
        providerId: "credential",
        userId: existing.id,
        password: hash,
      });
    }
    console.log(`Updated admin ${email}`);
    return;
  }

  const id = randomUUID();
  await db.transaction(async (tx) => {
    await tx.insert(schema.user).values({ id, name, email, emailVerified: true, role: "admin" });
    await tx.insert(schema.account).values({
      id: randomUUID(),
      accountId: id,
      providerId: "credential",
      userId: id,
      password: hash,
    });
  });
  console.log(`Created admin ${email}`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(closeDb);
