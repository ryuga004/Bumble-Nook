import "dotenv/config";
import { closeDb } from "../src/db";
import { cleanupStorage } from "../src/server/storage-cleanup";

cleanupStorage()
  .then(({ removed, failed }) => {
    console.log(`Removed ${removed} file(s); ${failed} failed and will be retried`);
    if (failed) process.exitCode = 1;
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(closeDb);
