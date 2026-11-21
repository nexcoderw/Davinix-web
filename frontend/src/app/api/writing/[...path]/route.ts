import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { hasValidCsrf } from "@/lib/auth/csrf";
import { authenticatedRequest, AuthenticationError } from "@/lib/auth/session";
import { isStableId } from "@/lib/catalog/api";
import { backendErrorResponse, invalidRequest } from "@/lib/server/backend";

type Context = { params: Promise<{ path: string[] }> };

interface Target {
  backendPath: string;
  body?: Record<string, unknown>;
  binary?: boolean;
}

export function storyBody(
  value: Record<string, unknown>,
  create: boolean,
): Record<string, unknown> | null {
  const title = typeof value.title === "string" ? value.title : null;
  const synopsis = typeof value.synopsis === "string" ? value.synopsis : null;
  if (value.genreId !== null && !isStableId(String(value.genreId))) return null;
  const genreId = value.genreId;
  if (title === null || synopsis === null) return null;
  const body: Record<string, unknown> = {
    title,
    synopsis,
    genre_id: genreId,
  };
  if (create) {
    if (
      typeof value.clientRequestId !== "string" ||
      !isStableId(value.clientRequestId)
    )
      return null;
    body.client_request_id = value.clientRequestId;
  }
  return body;
}

export function routeTarget(
  method: string,
  path: string[],
  value: Record<string, unknown>,
): Target | null {
  if (path.length === 1 && path[0] === "stories" && method === "GET")
    return { backendPath: "me/stories/" };
  if (path.length === 1 && path[0] === "stories" && method === "POST") {
    const body = storyBody(value, true);
    return body ? { backendPath: "me/stories/", body } : null;
  }

  const storyId = path[1];
  if (path[0] !== "stories" || !storyId || !isStableId(storyId)) return null;
  if (path.length === 2 && method === "GET")
    return { backendPath: `me/stories/${storyId}/` };
  if (path.length === 3 && path[2] === "cover-file" && method === "GET")
    return { backendPath: `story-images/${storyId}/cover/`, binary: true };
  if (path.length === 2 && method === "PATCH") {
    const body = storyBody(value, false);
    return body ? { backendPath: `me/stories/${storyId}/`, body } : null;
  }
  if (path.length === 3 && path[2] === "chapters" && method === "POST") {
    if (typeof value.title !== "string" || typeof value.content !== "string")
      return null;
    return {
      backendPath: `me/stories/${storyId}/chapters/`,
      body: { title: value.title, content: value.content },
    };
  }
  if (
    path.length === 4 &&
    path[2] === "chapters" &&
    path[3] === "reorder" &&
    method === "POST"
  ) {
    if (
      !Array.isArray(value.orderedIds) ||
      !value.orderedIds.every((id) => typeof id === "string" && isStableId(id))
    )
      return null;
    return {
      backendPath: `me/stories/${storyId}/chapters/reorder/`,
      body: { ordered_ids: value.orderedIds },
    };
  }
  const chapterId = path[3];
  if (
    path.length === 4 &&
    path[2] === "chapters" &&
    chapterId &&
    isStableId(chapterId)
  ) {
    if (method === "DELETE")
      return { backendPath: `me/stories/${storyId}/chapters/${chapterId}/` };
    if (
      method === "PATCH" &&
      typeof value.title === "string" &&
      typeof value.content === "string"
    )
      return {
        backendPath: `me/stories/${storyId}/chapters/${chapterId}/`,
        body: { title: value.title, content: value.content },
      };
  }
  if (path.length === 3 && path[2] === "publish" && method === "POST")
    return { backendPath: `me/stories/${storyId}/publish/` };
  return null;
}

export function parseWritingBody(raw: string): Record<string, unknown> | null {
  if (!raw.trim()) return {};
  try {
    const value = JSON.parse(raw) as unknown;
    return value && typeof value === "object" && !Array.isArray(value)
      ? (value as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

async function handle(
  request: NextRequest,
  context: Context,
): Promise<NextResponse> {
  const method = request.method;
  if (method !== "GET" && !hasValidCsrf(request))
    return invalidRequest(
      "The security check failed. Refresh and try again.",
      403,
    );

  const { path } = await context.params;
  const storyId = path[1];
  const coverUpload =
    method === "POST" &&
    path.length === 3 &&
    path[0] === "stories" &&
    isStableId(storyId ?? "") &&
    path[2] === "cover";
  let body: Record<string, unknown> = {};
  let uploadBody: FormData | null = null;
  if (coverUpload) {
    try {
      const input = await request.formData();
      const file = input.get("file");
      const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);
      if (
        !(file instanceof File) ||
        !allowed.has(file.type) ||
        file.size > 5 * 1024 * 1024
      )
        return invalidRequest("Choose a JPEG, PNG, or WebP image up to 5 MB.");
      uploadBody = new FormData();
      uploadBody.set("file", file);
    } catch {
      return invalidRequest("The story image upload is invalid.");
    }
  } else if (method !== "GET" && method !== "DELETE") {
    const value = parseWritingBody(await request.text());
    if (!value) return invalidRequest("The story request is invalid.");
    body = value;
  }

  const target = coverUpload
    ? { backendPath: `me/stories/${storyId}/cover/` }
    : routeTarget(method, path, body);
  if (!target) return invalidRequest("The story request is invalid.");
  try {
    const response = await authenticatedRequest(
      await cookies(),
      target.backendPath,
      {
        method,
        ...(uploadBody
          ? { body: uploadBody }
          : target.body
            ? {
                headers: { "content-type": "application/json" },
                body: JSON.stringify(target.body),
              }
            : {}),
      },
    );
    if (!response.ok)
      return backendErrorResponse(
        response,
        "The story request could not be completed.",
      );
    if (target.binary) {
      return new NextResponse(response.body, {
        status: response.status,
        headers: {
          "content-type": response.headers.get("content-type") ?? "image/jpeg",
          "cache-control":
            response.headers.get("cache-control") ?? "private, max-age=300",
        },
      });
    }
    if (response.status === 204) return new NextResponse(null, { status: 204 });
    return NextResponse.json(await response.json(), {
      status: response.status,
    });
  } catch (error) {
    const status = error instanceof AuthenticationError ? error.status : 503;
    return invalidRequest(
      status === 401
        ? "Sign in to continue writing."
        : "The story service is temporarily unavailable.",
      status,
    );
  }
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const DELETE = handle;
