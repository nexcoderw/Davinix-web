import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { hasValidCsrf } from "@/lib/auth/csrf";
import { authError } from "@/lib/auth/http";
import { apiUrl } from "@/lib/auth/session";
import { backendErrorResponse } from "@/lib/server/backend";

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!hasValidCsrf(request))
    return authError("The security check failed.", 403, "csrf_failed");
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return authError("The reset request is invalid.", 400, "invalid_request");
  }
  const passwordFields = ["password", "confirmPassword"];
  if (passwordFields.some((key) => typeof body[key] !== "string" || !body[key]))
    return authError(
      "Complete every password reset field.",
      400,
      "validation_error",
    );
  const usesTicket =
    typeof body.resetToken === "string" && Boolean(body.resetToken);
  const usesLink =
    typeof body.uid === "string" && typeof body.token === "string";
  if (!usesTicket && !usesLink)
    return authError(
      "Verify the code sent to your email first.",
      400,
      "validation_error",
    );
  try {
    const response = await fetch(apiUrl("auth/password-reset/confirm/"), {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        ...(usesTicket
          ? { reset_token: body.resetToken }
          : { uid: body.uid, token: body.token }),
        password: body.password,
        confirm_password: body.confirmPassword,
      }),
      cache: "no-store",
    });
    if (!response.ok)
      return backendErrorResponse(
        response,
        usesTicket
          ? "The password reset session is invalid or expired."
          : "The reset link is invalid or expired.",
      );
    return NextResponse.json(await response.json());
  } catch {
    return authError(
      "Password reset is temporarily unavailable.",
      503,
      "service_unavailable",
    );
  }
}
