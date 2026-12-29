import "server-only";
import { count, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import type { CategoryDto } from "@/lib/api-types";
import type { CategoryInput } from "@/lib/validation";
import { categoryInputSchema } from "@/lib/validation";
import { conflict, notFoundError } from "@/server/http";

const { category, listingCategory } = schema;

type CategoryData = ReturnType<typeof categoryInputSchema.parse>;
export type { CategoryInput };

const dto = (c: typeof category.$inferSelect): CategoryDto => ({
  id: c.id,
  slug: c.slug,
  name: c.name,
  position: c.position,
});

export async function createCategory(data: CategoryData): Promise<CategoryDto> {
  const [row] = await db.insert(category).values(data).returning();
  return dto(row);
}

export async function updateCategory(id: string, data: CategoryData): Promise<CategoryDto> {
  const [row] = await db.update(category).set(data).where(eq(category.id, id)).returning();
  if (!row) throw notFoundError("Category not found");
  return dto(row);
}

export async function deleteCategory(id: string): Promise<{ id: string }> {
  const [{ n }] = await db.select({ n: count() }).from(listingCategory).where(eq(listingCategory.categoryId, id));
  if (n > 0) throw conflict(`Category is used by ${n} listing${n === 1 ? "" : "s"}`);
  const removed = await db.delete(category).where(eq(category.id, id)).returning({ id: category.id });
  if (removed.length === 0) throw notFoundError("Category not found");
  return { id };
}
