import { categoryInputSchema } from "@/lib/validation";
import { createCategory } from "@/server/categories";
import { adminRoute, ok, readJson } from "@/server/http";
import { listAdminCategories } from "@/server/listings";

export const GET = adminRoute(async () => ok(await listAdminCategories()));

export const POST = adminRoute(async (req) =>
  ok(await createCategory(await readJson(req, categoryInputSchema)), { status: 201 }),
);
