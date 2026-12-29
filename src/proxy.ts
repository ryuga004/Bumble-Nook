import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";

const handleI18nRouting = createMiddleware(routing);

const NOINDEX = "noindex, nofollow";

function notFound(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = `/${routing.defaultLocale}/_not-found`;
  return NextResponse.rewrite(url, { status: 404 });
}

export function proxy(request: NextRequest) {
  const host = request.headers.get("host")?.toLowerCase();
  const publicHost = process.env.PUBLIC_HOST?.toLowerCase();
  const adminHost = process.env.ADMIN_HOST?.toLowerCase();
  const { pathname } = request.nextUrl;

  if (host && host === adminHost) {
    if (pathname === "/robots.txt") {
      return new NextResponse("User-agent: *\nDisallow: /\n", {
        headers: { "Content-Type": "text/plain", "X-Robots-Tag": NOINDEX },
      });
    }
    if (pathname.startsWith("/api/")) {
      const res = NextResponse.next();
      res.headers.set("X-Robots-Tag", NOINDEX);
      res.headers.set("Cache-Control", "no-store");
      return res;
    }
    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? "/admin" : `/admin${pathname}`;
    const res = NextResponse.rewrite(url);
    res.headers.set("X-Robots-Tag", NOINDEX);
    res.headers.set("Cache-Control", "private, no-store");
    return res;
  }

  if (host && host === publicHost) {
    if (
      pathname === "/admin" ||
      pathname.startsWith("/admin/") ||
      pathname.startsWith("/api/auth/") ||
      pathname.startsWith("/api/admin/")
    ) {
      return notFound(request);
    }
    if (pathname.startsWith("/api/") || pathname.startsWith("/_vercel") || pathname.includes(".")) {
      return NextResponse.next();
    }
    return handleI18nRouting(request);
  }

  return new NextResponse("Unknown host", { status: 400 });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
