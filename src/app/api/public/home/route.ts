import { ok, publicRoute } from "@/server/http";
import { getHome } from "@/server/listings";

export const GET = publicRoute(async () => {
  const res = ok(await getHome());
  res.headers.set("Cache-Control", "public, max-age=0, s-maxage=60, stale-while-revalidate=300");
  return res;
});
