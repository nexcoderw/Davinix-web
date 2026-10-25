import { NextResponse } from "next/server";

export async function backendErrorResponse(
  response: Response,
  fallback: string,
): Promise<NextResponse> {
  let detail = fallback;
  let fields: Record<string, unknown> | undefined;
  let code: string | undefined;
  try {
    const body = (await response.json()) as {
      code?: unknown;
      detail?: unknown;
      fields?: unknown;
    };
    if (typeof body.detail === "string" && body.detail) detail = body.detail;
    if (typeof body.code === "string") code = body.code;
    if (body.fields && typeof body.fields === "object")
      fields = body.fields as Record<string, unknown>;
  } catch {
    // The fallback intentionally hides non-JSON upstream responses.
  }
  const status =
    response.status >= 400 && response.status < 600 ? response.status : 502;
  return NextResponse.json(
    { detail, ...(code ? { code } : {}), ...(fields ? { fields } : {}) },
    { status },
  );
}

export function invalidRequest(detail: string, status = 400): NextResponse {
  return NextResponse.json({ detail }, { status });
}
