import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/auth/session";

export function proxy(request: NextRequest): NextResponse {
  const hasSession = Boolean(
    request.cookies.get(ACCESS_COOKIE)?.value ||
    request.cookies.get(REFRESH_COOKIE)?.value,
  );
  if (hasSession) return NextResponse.next();

  const login = new URL("/login", request.url);
  login.searchParams.set(
    "returnTo",
    `${request.nextUrl.pathname}${request.nextUrl.search}`,
  );
  return NextResponse.redirect(login);
}

export const config = {
  matcher: [
    "/account/:path*",
    "/admin/:path*",
    "/billing/:path*",
    "/library/:path*",
    "/my-list/:path*",
    "/notifications/:path*",
    "/onboarding/:path*",
    "/movies/:movieId/watch",
    "/movies/:movieId/community",
    "/stories/:storyId/read",
    "/stories/new",
    "/stories/manage/:path*",
    "/studio/:path*",
    "/watch-history/:path*",
  ],
};
