import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { hasValidCsrf } from "@/lib/auth/csrf";
import { authError } from "@/lib/auth/http";
import { signOut } from "@/lib/auth/session";

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!hasValidCsrf(request))
    return authError(
      "The security check failed. Refresh and try again.",
      403,
      "csrf_failed",
    );
  try {
    await signOut(await cookies());
  } catch {
    // The local session is still cleared by the adapter when Django is unavailable.
  }
  return NextResponse.json({ signedOut: true });
}
