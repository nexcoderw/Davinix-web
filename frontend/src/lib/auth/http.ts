import { NextResponse } from "next/server";
import type { ApiErrorBody } from "./types";

export function authError(
  detail: string,
  status: number,
  code = "authentication_failed",
  fields?: Record<string, string[]>,
): NextResponse<ApiErrorBody> {
  return NextResponse.json(
    { code, detail, ...(fields ? { fields } : {}) },
    { status },
  );
}
