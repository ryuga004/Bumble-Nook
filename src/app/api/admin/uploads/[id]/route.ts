import { adminRoute, ok, uuidParam } from "@/server/http";
import { discardUpload } from "@/server/uploads";

export const DELETE = adminRoute<{ id: string }>(async (_req, { params }) =>
  ok(await discardUpload(uuidParam(params.id))),
);
