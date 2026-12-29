import { categoryInputSchema } from "@/lib/validation";
import { deleteCategory, updateCategory } from "@/server/categories";
import { adminRoute, ok, readJson, uuidParam } from "@/server/http";

export const PUT = adminRoute<{ id: string }>(async (req, { params }) => {
  const id = uuidParam(params.id);
  return ok(await updateCategory(id, await readJson(req, categoryInputSchema)));
});

export const DELETE = adminRoute<{ id: string }>(async (_req, { params }) =>
  ok(await deleteCategory(uuidParam(params.id))),
);
