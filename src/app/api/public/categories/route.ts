import { ok, publicRoute } from "@/server/http";
import { listPublicCategories } from "@/server/listings";

export const GET = publicRoute(async () => {
  const res = ok(await listPublicCategories());
  res.headers.set("Cache-Control", "public, max-age=0, s-maxage=60, stale-while-revalidate=300");
  return res;
});
