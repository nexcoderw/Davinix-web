import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { hasValidCsrf } from "@/lib/auth/csrf";
import { authError } from "@/lib/auth/http";
import { apiUrl } from "@/lib/auth/session";
import { backendErrorResponse } from "@/lib/server/backend";

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!hasValidCsrf(request))
    return authError("The security check failed.", 403, "csrf_failed");
  let token = "";
  try {
    const body = (await request.json()) as { token?: unknown };
    token = typeof body.token === "string" ? body.token : "";
  } catch {
    return authError(
      "The verification link is invalid.",
      400,
      "invalid_request",
    );
  }
  if (!token)
    return authError(
      "The verification link is invalid.",
      400,
      "validation_error",
    );
  try {
    const response = await fetch(apiUrl("auth/email-verification/confirm/"), {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({ token }),
      cache: "no-store",
    });
    if (!response.ok)
      return backendErrorResponse(
        response,
        "The verification link is invalid or expired.",
      );
    return NextResponse.json(await response.json());
  } catch {
    return authError(
      "Email verification is temporarily unavailable.",
      503,
      "service_unavailable",
    );
  }
}
