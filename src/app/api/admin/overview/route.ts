import { adminRoute, ok } from "@/server/http";
import { getAdminOverview } from "@/server/listings";

export const GET = adminRoute(async () => ok(await getAdminOverview()));
