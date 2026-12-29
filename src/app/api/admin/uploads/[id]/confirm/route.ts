import { adminRoute, ok, uuidParam } from "@/server/http";
import { confirmUpload } from "@/server/uploads";

export const POST = adminRoute<{ id: string }>(async (_req, { params }) =>
  ok(await confirmUpload(uuidParam(params.id))),
);
