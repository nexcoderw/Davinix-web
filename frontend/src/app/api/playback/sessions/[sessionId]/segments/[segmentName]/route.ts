import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { authenticatedRequest, AuthenticationError } from "@/lib/auth/session";
import { isStableId } from "@/lib/catalog/api";
import { backendErrorResponse, invalidRequest } from "@/lib/server/backend";

export async function GET(
  _request: Request,
  context: { params: Promise<{ sessionId: string; segmentName: string }> },
): Promise<NextResponse> {
  const { sessionId, segmentName } = await context.params;
  if (!isStableId(sessionId) || !/^[a-zA-Z0-9._-]+\.ts$/u.test(segmentName))
    return invalidRequest("Invalid media segment.");

  try {
    const response = await authenticatedRequest(
      await cookies(),
      `playback/sessions/${sessionId}/segments/${segmentName}/`,
    );
    if (!response.ok)
      return backendErrorResponse(
        response,
        "The media segment could not be loaded.",
      );
    return new NextResponse(await response.arrayBuffer(), {
      headers: {
        "content-type": response.headers.get("content-type") ?? "video/mp2t",
        "cache-control": "private, no-store",
      },
    });
  } catch (error) {
    const status = error instanceof AuthenticationError ? error.status : 503;
    return invalidRequest("The media segment could not be loaded.", status);
  }
}
