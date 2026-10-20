import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { hasValidCsrf } from "@/lib/auth/csrf";
import { authError } from "@/lib/auth/http";
import { AuthenticationError, refreshSession } from "@/lib/auth/session";

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!hasValidCsrf(request))
    return authError(
      "The security check failed. Refresh and try again.",
      403,
      "csrf_failed",
    );
  try {
    await refreshSession(await cookies());
    return NextResponse.json({ refreshed: true });
  } catch (error) {
    if (error instanceof AuthenticationError)
      return authError(error.message, error.status);
    return authError(
      "Session refresh is temporarily unavailable.",
      503,
      "service_unavailable",
    );
  }
}
