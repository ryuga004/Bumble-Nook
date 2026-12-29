import { publicListingQuerySchema } from "@/lib/validation";
import { ok, publicRoute, readQuery } from "@/server/http";
import { listPublished } from "@/server/listings";

export const GET = publicRoute(async (req) => {
  const res = ok(await listPublished(readQuery(req, publicListingQuerySchema)));
  res.headers.set("Cache-Control", "public, max-age=0, s-maxage=60, stale-while-revalidate=300");
  return res;
});
