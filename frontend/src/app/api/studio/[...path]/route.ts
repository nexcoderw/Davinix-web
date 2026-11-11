import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { hasValidCsrf } from "@/lib/auth/csrf";
import { authenticatedRequest, AuthenticationError } from "@/lib/auth/session";
import { isStableId } from "@/lib/catalog/api";
import { backendErrorResponse, invalidRequest } from "@/lib/server/backend";

type Context = { params: Promise<{ path: string[] }> };
type Body = Record<string, unknown>;
interface Target {
  backendPath: string;
  body?: Body;
}

const rename: Record<string, string> = {
  clientRequestId: "client_request_id",
  sourceStoryId: "source_story",
  storyConcept: "story_concept",
  genreId: "genre",
  intendedAudience: "intended_audience",
  estimatedDurationMinutes: "estimated_duration_minutes",
  visualStyle: "visual_style",
  targetFormat: "target_format",
  ageRange: "age_range",
  likenessConsentConfirmed: "likeness_consent_confirmed",
  sceneNumber: "scene_number",
  scriptReference: "script_reference",
  timeOfDay: "time_of_day",
  cameraDirections: "camera_directions",
  visualPrompt: "visual_prompt",
  durationTargetSeconds: "duration_target_seconds",
  characterIds: "characters",
  orderedIds: "ordered_ids",
  generationType: "generation_type",
  sceneId: "scene_id",
  idempotencyKey: "idempotency_key",
  ageRating: "age_rating",
  rightsDeclaration: "rights_declaration",
  aiDisclosure: "ai_disclosure",
  contentWarnings: "content_warnings",
};

function mapped(body: Body, allowed: string[]): Body | null {
  const result: Body = {};
  for (const key of allowed) {
    if (!(key in body)) continue;
    result[rename[key] ?? key] = body[key];
  }
  if (Object.keys(body).some((key) => !allowed.includes(key))) return null;
  return result;
}

const projectFields = [
  "clientRequestId",
  "sourceStoryId",
  "title",
  "description",
  "storyConcept",
  "genreId",
  "language",
  "intendedAudience",
  "estimatedDurationMinutes",
  "visualStyle",
  "targetFormat",
];
const characterFields = [
  "name",
  "role",
  "ageRange",
  "personality",
  "biography",
  "relationships",
  "likenessConsentConfirmed",
];
const sceneFields = [
  "sceneNumber",
  "title",
  "description",
  "scriptReference",
  "location",
  "timeOfDay",
  "dialogue",
  "cameraDirections",
  "visualPrompt",
  "durationTargetSeconds",
  "characterIds",
];

function target(
  method: string,
  path: string[],
  body: Body,
  search: URLSearchParams,
): Target | null {
  if (path.length === 1 && path[0] === "sources" && method === "GET")
    return { backendPath: "me/stories/" };
  if (path.length === 1 && path[0] === "projects") {
    if (method === "GET") return { backendPath: "studio/projects/" };
    if (method === "POST") {
      const value = mapped(body, projectFields);
      return value ? { backendPath: "studio/projects/", body: value } : null;
    }
  }
  if (
    path[0] === "generation-jobs" &&
    isStableId(path[1] ?? "") &&
    path.length === 3
  ) {
    if (path[2] === "cancel" && method === "POST")
      return { backendPath: `studio/generation-jobs/${path[1]}/cancel/` };
    if (path[2] === "retry" && method === "POST") {
      const value = mapped(body, ["idempotencyKey", "confirmed"]);
      return value
        ? {
            backendPath: `studio/generation-jobs/${path[1]}/retry/`,
            body: value,
          }
        : null;
    }
  }
  const projectId = path[1];
  if (path[0] !== "projects" || !projectId || !isStableId(projectId))
    return null;
  if (path.length === 2) {
    if (method === "GET")
      return { backendPath: `studio/projects/${projectId}/` };
    if (method === "PATCH") {
      const value = mapped(body, projectFields);
      return value
        ? { backendPath: `studio/projects/${projectId}/`, body: value }
        : null;
    }
  }
  const resource = path[2];
  if (resource === "script" && path.length === 3) {
    if (method === "GET")
      return { backendPath: `studio/projects/${projectId}/script/` };
    if (method === "PUT" && typeof body.content === "string")
      return {
        backendPath: `studio/projects/${projectId}/script/`,
        body: { content: body.content },
      };
  }
  if (resource === "text-story" && path.length === 3 && method === "POST")
    return {
      backendPath: `studio/projects/${projectId}/text-story/`,
      body: {},
    };
  if (resource === "characters") {
    if (path.length === 3 && method === "GET")
      return { backendPath: `studio/projects/${projectId}/characters/` };
    const value = mapped(body, characterFields);
    if (!value) return null;
    if (path.length === 3 && method === "POST")
      return {
        backendPath: `studio/projects/${projectId}/characters/`,
        body: value,
      };
    if (path.length === 4 && isStableId(path[3]) && method === "PATCH")
      return {
        backendPath: `studio/projects/${projectId}/characters/${path[3]}/`,
        body: value,
      };
  }
  if (resource === "scenes") {
    if (path.length === 3 && method === "GET")
      return { backendPath: `studio/projects/${projectId}/scenes/` };
    if (path.length === 4 && path[3] === "reorder" && method === "POST") {
      const value = mapped(body, ["orderedIds"]);
      return value
        ? {
            backendPath: `studio/projects/${projectId}/scenes/reorder/`,
            body: value,
          }
        : null;
    }
    if (path.length === 3 && method === "POST") {
      const value = mapped(body, sceneFields);
      return value
        ? { backendPath: `studio/projects/${projectId}/scenes/`, body: value }
        : null;
    }
    if (path.length === 4 && isStableId(path[3])) {
      if (method === "DELETE")
        return {
          backendPath: `studio/projects/${projectId}/scenes/${path[3]}/`,
        };
      if (method === "PATCH") {
        const value = mapped(body, sceneFields);
        return value
          ? {
              backendPath: `studio/projects/${projectId}/scenes/${path[3]}/`,
              body: value,
            }
          : null;
      }
    }
  }
  if (resource === "estimate" && method === "GET") {
    const generationType = search.get("generationType");
    const sceneId = search.get("sceneId");
    if (!generationType || (sceneId && !isStableId(sceneId))) return null;
    const query = new URLSearchParams({ generation_type: generationType });
    if (sceneId) query.set("scene_id", sceneId);
    return { backendPath: `studio/projects/${projectId}/estimate/?${query}` };
  }
  if (resource === "generate" && path.length === 3) {
    if (method === "GET")
      return { backendPath: `studio/projects/${projectId}/generate/` };
    if (method === "POST") {
      const value = mapped(body, [
        "generationType",
        "sceneId",
        "prompt",
        "idempotencyKey",
        "confirmed",
      ]);
      return value
        ? { backendPath: `studio/projects/${projectId}/generate/`, body: value }
        : null;
    }
  }
  if (resource === "exports" && path.length === 3) {
    if (method === "GET")
      return { backendPath: `studio/projects/${projectId}/exports/` };
    if (method === "POST")
      return { backendPath: `studio/projects/${projectId}/exports/`, body: {} };
  }
  if (resource === "publication" && path.length === 3) {
    if (method === "GET")
      return { backendPath: `studio/projects/${projectId}/publication/` };
    if (method === "POST") {
      const value = mapped(body, [
        "ageRating",
        "rightsDeclaration",
        "aiDisclosure",
        "contentWarnings",
      ]);
      return value
        ? {
            backendPath: `studio/projects/${projectId}/publication/`,
            body: value,
          }
        : null;
    }
  }
  return null;
}

async function handle(
  request: NextRequest,
  context: Context,
): Promise<NextResponse> {
  if (request.method !== "GET" && !hasValidCsrf(request))
    return invalidRequest(
      "The security check failed. Refresh and try again.",
      403,
    );
  let body: Body = {};
  if (!["GET", "DELETE"].includes(request.method)) {
    try {
      const value = (await request.json()) as unknown;
      if (!value || typeof value !== "object" || Array.isArray(value))
        return invalidRequest("The Studio request is invalid.");
      body = value as Body;
    } catch {
      return invalidRequest("The Studio request is invalid.");
    }
  }
  const route = target(
    request.method,
    (await context.params).path,
    body,
    request.nextUrl.searchParams,
  );
  if (!route) return invalidRequest("The Studio request is invalid.");
  try {
    const response = await authenticatedRequest(
      await cookies(),
      route.backendPath,
      {
        method: request.method,
        ...(route.body
          ? {
              headers: { "content-type": "application/json" },
              body: JSON.stringify(route.body),
            }
          : {}),
      },
    );
    if (!response.ok)
      return backendErrorResponse(
        response,
        "The Studio request could not be completed.",
      );
    if (response.status === 204) return new NextResponse(null, { status: 204 });
    return NextResponse.json(await response.json(), {
      status: response.status,
    });
  } catch (error) {
    const status = error instanceof AuthenticationError ? error.status : 503;
    return invalidRequest(
      status === 401
        ? "Sign in to open Movie Studio."
        : "Movie Studio is temporarily unavailable.",
      status,
    );
  }
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
