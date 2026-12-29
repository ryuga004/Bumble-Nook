import { NextResponse, type NextRequest } from "next/server";
import { getAdmin } from "@/lib/admin";
import { notFoundError, toErrorResponse, uuidParam } from "@/server/http";
import { resolveMedia } from "@/server/uploads";

function redirect(url: string, cacheControl: string) {
  const res = NextResponse.redirect(url, 302);
  res.headers.set("Cache-Control", cacheControl);
  return res;
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const id = uuidParam((await params).id);
    const download = request.nextUrl.searchParams.get("download") === "1";

    const publicUrl = await resolveMedia(id, { admin: false, download });
    if (publicUrl) return redirect(publicUrl, "public, max-age=300");

    if (await getAdmin()) {
      const adminUrl = await resolveMedia(id, { admin: true, download });
      if (adminUrl) return redirect(adminUrl, "private, no-store");
    }

    const res = toErrorResponse(notFoundError());
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  } catch (error) {
    return toErrorResponse(error);
  }
}
