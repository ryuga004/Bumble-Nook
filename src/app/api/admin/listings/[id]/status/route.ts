import { listingStatusSchema } from "@/lib/validation";
import { adminRoute, ok, readJson, uuidParam } from "@/server/http";
import { setListingStatus } from "@/server/listings";

export const PUT = adminRoute<{ id: string }>(async (req, { params }) => {
  const id = uuidParam(params.id);
  const body = await readJson(req, listingStatusSchema);
  return ok(await setListingStatus(id, body.status));
});
