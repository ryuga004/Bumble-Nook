import { ok, publicRoute } from "@/server/http";
import { listCategories } from "@/server/listings";

export const GET = publicRoute(async () => {
  const res = ok(await listCategories());
  res.headers.set("Cache-Control", "public, max-age=0, s-maxage=60, stale-while-revalidate=300");
  return res;
});
