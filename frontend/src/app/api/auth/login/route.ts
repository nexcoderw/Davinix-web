import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { hasValidCsrf } from "@/lib/auth/csrf";
import { authError } from "@/lib/auth/http";
import { AuthenticationError, signIn } from "@/lib/auth/session";

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!hasValidCsrf(request))
    return authError(
      "The security check failed. Refresh and try again.",
      403,
      "csrf_failed",
    );

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return authError(
      "Enter a valid email and password.",
      400,
      "invalid_request",
    );
  }

  const value = body as { email?: unknown; password?: unknown };
  const email = typeof value.email === "string" ? value.email.trim() : "";
  const password = typeof value.password === "string" ? value.password : "";
  const fields: Record<string, string[]> = {};
  if (!/^\S+@\S+\.\S+$/u.test(email))
    fields.email = ["Enter a valid email address."];
  if (!password) fields.password = ["Enter your password."];
  if (Object.keys(fields).length)
    return authError(
      "Check the highlighted fields.",
      400,
      "validation_error",
      fields,
    );

  try {
    const user = await signIn(await cookies(), { email, password });
    return NextResponse.json({ user });
  } catch (error) {
    if (error instanceof AuthenticationError)
      return authError(error.message, error.status);
    return authError(
      "Authentication is temporarily unavailable. Please try again.",
      503,
      "service_unavailable",
    );
  }
}
