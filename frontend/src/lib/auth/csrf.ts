import type { NextRequest, NextResponse } from "next/server";

export const CSRF_COOKIE = "dav_csrf";
export const CSRF_HEADER = "x-csrf-token";

export function setCsrfCookie(response: NextResponse, token: string): void {
  response.cookies.set(CSRF_COOKIE, token, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60,
  });
}

export function hasValidCsrf(request: NextRequest): boolean {
  const cookie = request.cookies.get(CSRF_COOKIE)?.value;
  const header = request.headers.get(CSRF_HEADER);
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");

  if (!cookie || !header || cookie !== header || !origin || !host) return false;

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
