import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { setCsrfCookie } from "@/lib/auth/csrf";

export const dynamic = "force-dynamic";

export function GET(): NextResponse<{ csrfToken: string }> {
  const csrfToken = randomBytes(32).toString("base64url");
  const response = NextResponse.json({ csrfToken });
  setCsrfCookie(response, csrfToken);
  return response;
}
