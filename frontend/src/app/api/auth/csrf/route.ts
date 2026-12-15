import { randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { CSRF_COOKIE, setCsrfCookie } from "@/lib/auth/csrf";

export const dynamic = "force-dynamic";

export function GET(request: NextRequest): NextResponse<{ csrfToken: string }> {
  const existingToken = request.cookies.get(CSRF_COOKIE)?.value;
  const csrfToken = existingToken ?? randomBytes(32).toString("base64url");
  const response = NextResponse.json({ csrfToken });
  if (!existingToken) setCsrfCookie(response, csrfToken);
  return response;
}
