import { listingInputSchema } from "@/lib/validation";
import { adminRoute, ok, readJson, uuidParam } from "@/server/http";
import { deleteListing, getAdminListing, updateListing } from "@/server/listings";

export const GET = adminRoute<{ id: string }>(async (_req, { params }) =>
  ok(await getAdminListing(uuidParam(params.id))),
);

export const PUT = adminRoute<{ id: string }>(async (req, { params }) => {
  const id = uuidParam(params.id);
  return ok(await updateListing(id, await readJson(req, listingInputSchema)));
});

export const DELETE = adminRoute<{ id: string }>(async (_req, { params }) =>
  ok(await deleteListing(uuidParam(params.id))),
);
