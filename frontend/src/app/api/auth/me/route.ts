import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { hasValidCsrf } from "@/lib/auth/csrf";
import { authError } from "@/lib/auth/http";
import {
  authenticatedRequest,
  AuthenticationError,
  getCurrentUser,
} from "@/lib/auth/session";
import { backendErrorResponse } from "@/lib/server/backend";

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

export async function PATCH(request: NextRequest): Promise<NextResponse> {
  if (!hasValidCsrf(request))
    return authError(
      "The security check failed. Refresh and try again.",
      403,
      "csrf_failed",
    );
  let body: Record<string, unknown>;
  try {
    const value = (await request.json()) as unknown;
    if (!value || typeof value !== "object" || Array.isArray(value))
      throw new Error();
    body = value as Record<string, unknown>;
  } catch {
    return authError("The profile request is invalid.", 400, "invalid_request");
  }
  const allowed = new Set(["displayName", "bio", "avatarUrl"]);
  if (Object.keys(body).some((key) => !allowed.has(key)))
    return authError(
      "The profile request contains unsupported fields.",
      400,
      "invalid_request",
    );
  const payload = {
    ...(typeof body.displayName === "string"
      ? { display_name: body.displayName }
      : {}),
    ...(typeof body.bio === "string" ? { bio: body.bio } : {}),
    ...(typeof body.avatarUrl === "string"
      ? { avatar_url: body.avatarUrl }
      : {}),
  };
  try {
    const response = await authenticatedRequest(await cookies(), "auth/me/", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok)
      return backendErrorResponse(response, "Your profile could not be saved.");
    const user = (await response.json()) as {
      id: string;
      email: string;
      username: string;
      display_name: string;
      bio: string;
      avatar_url: string;
      cover_url: string;
      role: string;
      email_verified: boolean;
    };
    return NextResponse.json({
      user: {
        id: String(user.id),
        email: user.email,
        username: user.username,
        displayName: user.display_name ?? "",
        bio: user.bio ?? "",
        avatarUrl: user.avatar_url ?? "",
        coverUrl: user.cover_url ?? "",
        role: user.role,
        emailVerified: user.email_verified ?? false,
      },
    });
  } catch (error) {
    const status = error instanceof AuthenticationError ? error.status : 503;
    return authError("Your profile could not be saved.", status);
  }
}
