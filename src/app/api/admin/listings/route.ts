import { adminListingQuerySchema, listingInputSchema } from "@/lib/validation";
import { adminRoute, ok, readJson, readQuery } from "@/server/http";
import { createListing, listAdmin } from "@/server/listings";

export const GET = adminRoute(async (req) => ok(await listAdmin(readQuery(req, adminListingQuerySchema))));

export const POST = adminRoute(async (req) =>
  ok(await createListing(await readJson(req, listingInputSchema)), { status: 201 }),
);
