import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { authenticatedRequest, AuthenticationError } from "@/lib/auth/session";
import { isStableId } from "@/lib/catalog/api";
import { backendErrorResponse, invalidRequest } from "@/lib/server/backend";

export async function GET(
  _request: Request,
  context: { params: Promise<{ sessionId: string }> },
): Promise<NextResponse> {
  const { sessionId } = await context.params;
  if (!isStableId(sessionId))
    return invalidRequest("Invalid playback session.");

  try {
    const response = await authenticatedRequest(
      await cookies(),
      `playback/sessions/${sessionId}/manifest/`,
      { redirect: "manual" },
    );
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location)
        return invalidRequest("The stream location is unavailable.", 502);
      return NextResponse.redirect(location);
    }
    if (!response.ok)
      return backendErrorResponse(response, "The stream could not be loaded.");

    const manifest = await response.text();
    const rewritten = manifest
      .split(/\r?\n/u)
      .map((line) => {
        const value = line.trim();
        if (!value || value.startsWith("#")) return line;
        const segmentName = value.split("/").at(-1) ?? "";
        return `/api/playback/sessions/${sessionId}/segments/${encodeURIComponent(segmentName)}`;
      })
      .join("\n");
    return new NextResponse(rewritten, {
      headers: {
        "content-type": "application/vnd.apple.mpegurl",
        "cache-control": "private, no-store",
      },
    });
  } catch (error) {
    const status = error instanceof AuthenticationError ? error.status : 503;
    return invalidRequest(
      status === 401
        ? "Sign in to continue watching."
        : "The stream could not be loaded.",
      status,
    );
  }
}
