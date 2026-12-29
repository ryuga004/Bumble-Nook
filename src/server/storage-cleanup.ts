import { and, eq, inArray, isNull, lt, or } from "drizzle-orm";
import { db, schema } from "@/db";
import { deleteObjects } from "@/lib/storage";

const { asset } = schema;

export async function cleanupStorage(maxAgeHours = Number(process.env.CLEANUP_MAX_AGE_HOURS ?? 24)) {
  const cutoff = new Date(Date.now() - maxAgeHours * 3600 * 1000);
  const rows = await db
    .select({ key: asset.key })
    .from(asset)
    .where(
      or(
        eq(asset.status, "delete_pending"),
        and(eq(asset.status, "pending"), lt(asset.createdAt, cutoff)),
        and(eq(asset.status, "ready"), isNull(asset.listingId), lt(asset.updatedAt, cutoff)),
      ),
    )
    .limit(500);
  if (rows.length === 0) return { removed: 0, failed: 0 };
  const { deleted, failed } = await deleteObjects(rows.map((r) => r.key));
  if (deleted.length) await db.delete(asset).where(inArray(asset.key, deleted));
  return { removed: deleted.length, failed: failed.length };
}
