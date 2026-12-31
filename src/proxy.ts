import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";

const handleI18nRouting = createMiddleware(routing);

const NOINDEX = "noindex, nofollow";

function allowedHosts(): Set<string> {
  const hosts = [process.env.PUBLIC_HOST, process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL];
  return new Set(hosts.filter((h): h is string => Boolean(h)).map((h) => h.toLowerCase()));
}

const isAdminPath = (p: string) => p === "/admin" || p.startsWith("/admin/");

const isImageSource = (p: string) => p.startsWith("/api/media/") || p.startsWith("/images/");

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get("host")?.toLowerCase();
  if (!host && isImageSource(pathname)) return NextResponse.next();
  if (!host || !allowedHosts().has(host)) {
    return new NextResponse("Unknown host", { status: 400 });
  }

  if (isAdminPath(pathname) || pathname.startsWith("/api/admin/") || pathname.startsWith("/api/auth/")) {
    const res = NextResponse.next();
    res.headers.set("X-Robots-Tag", NOINDEX);
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  }

  if (pathname.startsWith("/api/") || pathname.startsWith("/_vercel") || pathname.includes(".")) {
    return NextResponse.next();
  }

  return handleI18nRouting(request);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
