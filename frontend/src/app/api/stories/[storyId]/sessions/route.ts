import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { hasValidCsrf } from "@/lib/auth/csrf";
import { authenticatedRequest, AuthenticationError } from "@/lib/auth/session";
import { isStableId } from "@/lib/catalog/api";
import { backendErrorResponse, invalidRequest } from "@/lib/server/backend";

async function safeRequest(
  path: string,
  init?: RequestInit,
): Promise<Response> {
  return authenticatedRequest(await cookies(), path, init);
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ storyId: string }> },
): Promise<NextResponse> {
  const { storyId } = await context.params;
  if (!isStableId(storyId)) return invalidRequest("Invalid story.");
  try {
    const response = await safeRequest(
      `interactive/sessions/?${new URLSearchParams({ story_id: storyId })}`,
    );
    if (response.status === 204) return new NextResponse(null, { status: 204 });
    if (!response.ok)
      return backendErrorResponse(
        response,
        "Your journey could not be restored.",
      );
    return NextResponse.json(await response.json());
  } catch (error) {
    const status = error instanceof AuthenticationError ? error.status : 503;
    return invalidRequest("Your journey could not be restored.", status);
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ storyId: string }> },
): Promise<NextResponse> {
  if (!hasValidCsrf(request))
    return invalidRequest(
      "The security check failed. Refresh and try again.",
      403,
    );
  const { storyId } = await context.params;
  if (!isStableId(storyId)) return invalidRequest("Invalid story.");
  let characterId: string | null = null;
  try {
    const body = (await request.json()) as { characterId?: unknown };
    characterId =
      typeof body.characterId === "string" ? body.characterId : null;
  } catch {
    return invalidRequest("Choose a valid character.");
  }
  if (characterId && !isStableId(characterId))
    return invalidRequest("Choose a valid character.");

  try {
    let response = await safeRequest(
      `interactive/sessions/?${new URLSearchParams({ story_id: storyId })}`,
    );
    let sessionId = "";
    if (response.ok && response.status !== 204) {
      const existing = (await response.json()) as {
        id?: unknown;
        story_id?: unknown;
        status?: unknown;
      };
      if (
        existing.status === "setup" &&
        existing.story_id === storyId &&
        typeof existing.id === "string" &&
        isStableId(existing.id)
      )
        sessionId = existing.id;
    } else if (response.status !== 204) {
      return backendErrorResponse(response, "Your journey could not start.");
    }

    if (!sessionId) {
      response = await safeRequest("interactive/sessions/", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ story_id: storyId }),
      });
      if (!response.ok)
        return backendErrorResponse(response, "Your journey could not start.");
      const created = (await response.json()) as { id?: unknown };
      if (typeof created.id !== "string" || !isStableId(created.id))
        return invalidRequest("The story service returned invalid data.", 502);
      sessionId = created.id;
    }

    if (characterId) {
      response = await safeRequest(
        `interactive/sessions/${sessionId}/character/`,
        {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ character_id: characterId }),
        },
      );
      if (!response.ok)
        return backendErrorResponse(
          response,
          "That character could not be selected.",
        );
    }

    response = await safeRequest(`interactive/sessions/${sessionId}/start/`, {
      method: "POST",
    });
    if (!response.ok)
      return backendErrorResponse(response, "Your journey could not start.");
    return NextResponse.json(await response.json());
  } catch (error) {
    const status = error instanceof AuthenticationError ? error.status : 503;
    return invalidRequest("Your journey could not start.", status);
  }
}
