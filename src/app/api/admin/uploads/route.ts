import { uploadRequestSchema } from "@/lib/validation";
import { adminRoute, ok, readJson } from "@/server/http";
import { createUpload } from "@/server/uploads";

export const POST = adminRoute(async (req) =>
  ok(await createUpload(await readJson(req, uploadRequestSchema)), { status: 201 }),
);
