import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { hasValidCsrf } from "@/lib/auth/csrf";
import { authenticatedRequest, AuthenticationError } from "@/lib/auth/session";
import { isStableId } from "@/lib/catalog/api";
import { backendErrorResponse, invalidRequest } from "@/lib/server/backend";

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!hasValidCsrf(request))
    return invalidRequest(
      "The security check failed. Refresh and try again.",
      403,
    );

  let movieId = "";
  try {
    const body = (await request.json()) as { movieId?: unknown };
    movieId = typeof body.movieId === "string" ? body.movieId : "";
  } catch {
    return invalidRequest("Choose a valid movie.");
  }
  if (!isStableId(movieId)) return invalidRequest("Choose a valid movie.");

  try {
    const response = await authenticatedRequest(
      await cookies(),
      "playback/sessions/",
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ movie_id: movieId }),
      },
    );
    if (!response.ok)
      return backendErrorResponse(
        response,
        "Playback is unavailable right now.",
      );
    const body = (await response.json()) as { id?: unknown };
    if (typeof body.id !== "string" || !isStableId(body.id))
      return invalidRequest("The playback service returned invalid data.", 502);
    return NextResponse.json({
      sessionId: body.id,
      manifestUrl: `/api/playback/sessions/${body.id}/manifest`,
    });
  } catch (error) {
    const status = error instanceof AuthenticationError ? error.status : 503;
    return invalidRequest(
      status === 401
        ? "Sign in to watch this title."
        : "Playback is unavailable right now.",
      status,
    );
  }
}
