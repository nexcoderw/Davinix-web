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
  try {
    const body = (await request.json()) as { email?: unknown };
    email = typeof body.email === "string" ? body.email.trim() : "";
  } catch {
    return authError("Enter a valid email address.", 400, "invalid_request");
  }
  if (!email)
    return authError("Enter a valid email address.", 400, "validation_error");
  try {
    const response = await fetch(apiUrl("auth/email-verification/resend/"), {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({ email }),
      cache: "no-store",
    });
    if (!response.ok)
      return backendErrorResponse(
        response,
        "A verification email could not be requested.",
      );
    return NextResponse.json(await response.json(), {
      status: response.status,
    });
  } catch {
    return authError(
      "Email verification is temporarily unavailable.",
      503,
      "service_unavailable",
    );
  }
}
