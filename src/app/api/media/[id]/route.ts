import { NextResponse, type NextRequest } from "next/server";
import { getAdmin } from "@/lib/admin";
import { config } from "@/lib/config";
import { notFoundError, toErrorResponse, uuidParam } from "@/server/http";
import { resolveMedia } from "@/server/uploads";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  let isAdminHost = false;
  const fail = (error: unknown) => {
    const res = toErrorResponse(error);
    if (isAdminHost) res.headers.set("Cache-Control", "private, no-store");
    return res;
  };

  try {
    isAdminHost = request.headers.get("host")?.toLowerCase() === config.adminHost;
    const id = uuidParam((await params).id);
    if (isAdminHost && !(await getAdmin())) return fail(notFoundError());
    const download = request.nextUrl.searchParams.get("download") === "1";
    const url = await resolveMedia(id, { admin: isAdminHost, download });
    if (!url) return fail(notFoundError());
    const res = NextResponse.redirect(url, 302);
    res.headers.set("Cache-Control", isAdminHost ? "private, no-store" : "public, max-age=300");
    return res;
  } catch (error) {
    return fail(error);
  }
}
