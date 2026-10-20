import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { authError } from "@/lib/auth/http";
import { AuthenticationError, getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  try {
    const user = await getCurrentUser(await cookies());
    return user
      ? NextResponse.json({ user })
      : authError("Sign in to continue.", 401, "authentication_required");
  } catch (error) {
    if (error instanceof AuthenticationError)
      return authError(error.message, error.status);
    return authError(
      "We could not restore your account right now.",
      503,
      "service_unavailable",
    );
  }
}
