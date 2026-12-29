import "dotenv/config";
import { and, eq, inArray, isNull, lt, or } from "drizzle-orm";
import { closeDb, db, schema } from "../src/db";
import { deleteObjects } from "../src/lib/storage";

const { asset } = schema;
const MAX_AGE_HOURS = Number(process.env.CLEANUP_MAX_AGE_HOURS ?? 24);

async function main() {
  const cutoff = new Date(Date.now() - MAX_AGE_HOURS * 3600 * 1000);
  const rows = await db
    .select({ id: asset.id, key: asset.key })
    .from(asset)
    .where(
      or(
        eq(asset.status, "delete_pending"),
        and(eq(asset.status, "pending"), lt(asset.createdAt, cutoff)),
        and(eq(asset.status, "ready"), isNull(asset.listingId), lt(asset.updatedAt, cutoff)),
      ),
    );
  if (rows.length === 0) {
    console.log("Nothing to clean up");
    return;
  }
  const { deleted, failed } = await deleteObjects(rows.map((r) => r.key));
  if (deleted.length) await db.delete(asset).where(inArray(asset.key, deleted));
  console.log(`Removed ${deleted.length} file(s); ${failed.length} failed and will be retried`);
  if (failed.length) process.exitCode = 1;
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(closeDb);
