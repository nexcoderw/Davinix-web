import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { hasValidCsrf } from "@/lib/auth/csrf";
import { authError } from "@/lib/auth/http";
import { apiUrl } from "@/lib/auth/session";
import { backendErrorResponse } from "@/lib/server/backend";

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!hasValidCsrf(request))
    return authError("The security check failed.", 403, "csrf_failed");
  let email = "";
  let code = "";
  try {
    const body = (await request.json()) as Record<string, unknown>;
    email = typeof body.email === "string" ? body.email.trim() : "";
    code = typeof body.code === "string" ? body.code.trim() : "";
  } catch {
    return authError(
      "Enter the six-digit verification code.",
      400,
      "invalid_request",
    );
  }
  if (!email || !/^\d{6}$/u.test(code))
    return authError(
      "Enter the six-digit verification code.",
      400,
      "validation_error",
    );
  try {
    const response = await fetch(apiUrl("auth/password-reset/verify-code/"), {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({ email, code }),
      cache: "no-store",
    });
    if (!response.ok)
      return backendErrorResponse(
        response,
        "The verification code is invalid or expired.",
      );
    return NextResponse.json(await response.json());
  } catch {
    return authError(
      "Code verification is temporarily unavailable.",
      503,
      "service_unavailable",
    );
  }
}
