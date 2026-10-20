import { NextResponse } from "next/server";

export async function backendErrorResponse(
  response: Response,
  fallback: string,
): Promise<NextResponse> {
  let detail = fallback;
  try {
    const body = (await response.json()) as { detail?: unknown };
    if (typeof body.detail === "string" && body.detail) detail = body.detail;
  } catch {
    // The fallback intentionally hides non-JSON upstream responses.
  }
  const status =
    response.status >= 400 && response.status < 600 ? response.status : 502;
  return NextResponse.json({ detail }, { status });
}

export function invalidRequest(detail: string, status = 400): NextResponse {
  return NextResponse.json({ detail }, { status });
}
