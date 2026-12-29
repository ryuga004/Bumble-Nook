import { categoryInputSchema } from "@/lib/validation";
import { createCategory } from "@/server/categories";
import { adminRoute, ok, readJson } from "@/server/http";
import { listCategories } from "@/server/listings";

export const GET = adminRoute(async () => ok(await listCategories()));

export const POST = adminRoute(async (req) =>
  ok(await createCategory(await readJson(req, categoryInputSchema)), { status: 201 }),
);
