import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { hasValidCsrf } from "@/lib/auth/csrf";
import { authError } from "@/lib/auth/http";
import { apiUrl } from "@/lib/auth/session";
import { backendErrorResponse } from "@/lib/server/backend";

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!hasValidCsrf(request))
    return authError("The security check failed.", 403, "csrf_failed");
  let body: {
    email?: unknown;
    fullName?: unknown;
    password?: unknown;
    confirmPassword?: unknown;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return authError("Enter valid account details.", 400, "invalid_request");
  }
  if (
    typeof body.email !== "string" ||
    typeof body.fullName !== "string" ||
    typeof body.password !== "string" ||
    typeof body.confirmPassword !== "string"
  )
    return authError("Enter valid account details.", 400, "validation_error");
  if (body.password !== body.confirmPassword)
    return authError("Passwords do not match.", 400, "validation_error", {
      confirmPassword: ["Passwords do not match."],
    });
  try {
    const response = await fetch(apiUrl("auth/register/"), {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        email: body.email.trim(),
        full_name: body.fullName.trim(),
        password: body.password,
        confirm_password: body.confirmPassword,
      }),
      cache: "no-store",
    });
    if (!response.ok)
      return backendErrorResponse(
        response,
        "Your account could not be created.",
      );
    return NextResponse.json(await response.json(), {
      status: response.status,
    });
  } catch {
    return authError(
      "Registration is temporarily unavailable.",
      503,
      "service_unavailable",
    );
  }
}
