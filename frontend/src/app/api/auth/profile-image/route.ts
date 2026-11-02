import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { hasValidCsrf } from "@/lib/auth/csrf";
import { authError } from "@/lib/auth/http";
import { authenticatedRequest, AuthenticationError } from "@/lib/auth/session";
import { backendErrorResponse } from "@/lib/server/backend";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxImageBytes = 5 * 1024 * 1024;

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!hasValidCsrf(request))
    return authError(
      "The security check failed. Refresh and try again.",
      403,
      "csrf_failed",
    );

  let input: FormData;
  try {
    input = await request.formData();
  } catch {
    return authError("The image upload is invalid.", 400, "invalid_request");
  }
  const file = input.get("file");
  const kind = input.get("kind");
  if (!(file instanceof File) || (kind !== "avatar" && kind !== "cover"))
    return authError("Choose a profile image.", 400, "invalid_request");
  if (!allowedTypes.has(file.type) || file.size > maxImageBytes)
    return authError(
      "Choose a JPEG, PNG, or WebP image up to 5 MB.",
      400,
      "invalid_image",
    );

  const payload = new FormData();
  payload.set("file", file);
  payload.set("kind", kind);
  try {
    const response = await authenticatedRequest(
      await cookies(),
      "auth/me/profile-image/",
      { method: "POST", body: payload },
    );
    if (!response.ok)
      return backendErrorResponse(
        response,
        "Your image could not be uploaded.",
      );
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
    return authError("Your image could not be uploaded.", status);
  }
}
