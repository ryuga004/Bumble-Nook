import { SLUG_PATTERN } from "@/lib/validation";
import { notFoundError, ok, publicRoute } from "@/server/http";
import { getPublishedBySlug } from "@/server/listings";

export const GET = publicRoute<{ slug: string }>(async (_req, { params }) => {
  if (!SLUG_PATTERN.test(params.slug)) throw notFoundError();
  const item = await getPublishedBySlug(params.slug);
  if (!item) throw notFoundError("Listing not found");
  const res = ok(item);
  res.headers.set("Cache-Control", "public, max-age=0, s-maxage=60, stale-while-revalidate=300");
  return res;
});
