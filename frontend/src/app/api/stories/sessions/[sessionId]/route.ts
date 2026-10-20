import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { hasValidCsrf } from "@/lib/auth/csrf";
import { authenticatedRequest, AuthenticationError } from "@/lib/auth/session";
import { isStableId } from "@/lib/catalog/api";
import { backendErrorResponse, invalidRequest } from "@/lib/server/backend";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ sessionId: string }> },
): Promise<NextResponse> {
  if (!hasValidCsrf(request))
    return invalidRequest(
      "The security check failed. Refresh and try again.",
      403,
    );
  const { sessionId } = await context.params;
  if (!isStableId(sessionId)) return invalidRequest("Invalid story session.");

  let action = "";
  let decisionId = "";
  let choiceId = "";
  try {
    const body = (await request.json()) as Record<string, unknown>;
    action = typeof body.action === "string" ? body.action : "";
    decisionId = typeof body.decisionId === "string" ? body.decisionId : "";
    choiceId = typeof body.choiceId === "string" ? body.choiceId : "";
  } catch {
    return invalidRequest("Choose a valid story action.");
  }

  const restart = action === "restart";
  if (!restart && (!isStableId(decisionId) || !isStableId(choiceId)))
    return invalidRequest("Choose a valid story path.");

  try {
    const response = await authenticatedRequest(
      await cookies(),
      `interactive/sessions/${sessionId}/${restart ? "restart" : "choices"}/`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: restart
          ? undefined
          : JSON.stringify({ decision_id: decisionId, choice_id: choiceId }),
      },
    );
    if (!response.ok)
      return backendErrorResponse(response, "The story could not continue.");
    return NextResponse.json(await response.json());
  } catch (error) {
    const status = error instanceof AuthenticationError ? error.status : 503;
    return invalidRequest("The story could not continue.", status);
  }
}
