import { adminRoute, ok } from "@/server/http";

export const GET = adminRoute(async (_req, { admin }) => ok(admin));
