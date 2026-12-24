import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { hasValidCsrf } from "@/lib/auth/csrf";
import {
  apiUrl,
  authenticatedRequest,
  AuthenticationError,
  isAuthenticated,
} from "@/lib/auth/session";
import { isStableId } from "@/lib/catalog/api";
import { backendErrorResponse, invalidRequest } from "@/lib/server/backend";

type Context = { params: Promise<{ path: string[] }> };
type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
type Body = Record<string, unknown>;

const queryKeys = new Set([
  "page",
  "page_size",
  "limit",
  "offset",
  "search",
  "ordering",
  "status",
  "genre",
  "story_type",
  "days",
]);

const writeFields: Record<string, Set<string>> = {
  "POST me/watchlist": new Set(["movie_id"]),
  "PUT me/watch-progress": new Set([
    "movie",
    "position_seconds",
    "duration_seconds",
  ]),
  "PATCH creators/me": new Set([
    "display_name",
    "biography",
    "avatar_url",
    "cover_url",
    "public_region",
  ]),
  "POST creator-follow": new Set(),
  "POST creator-report": new Set(["reason", "details"]),
  "POST movie-comments": new Set(["content", "parent_id"]),
  "PATCH comment-detail": new Set(["content"]),
  "POST comment-report": new Set(["reason", "details"]),
  "POST movie-reviews": new Set(["rating", "review_text"]),
  "POST story-like": new Set(),
  "POST story-comments": new Set(["content", "parent_id"]),
  "POST story-comment-like": new Set(),
  "POST reader-presence": new Set(),
  "POST conversations": new Set(["recipient_id"]),
  "POST conversation-message": new Set(["content"]),
  "POST calls": new Set(["recipient_id", "mode"]),
  "POST call-action": new Set(),
  "POST call-signal": new Set(["kind", "payload"]),
  "PATCH review-detail": new Set(["rating", "review_text"]),
  "POST review-report": new Set(["reason", "details"]),
  "POST notification-read": new Set(),
  "POST notifications-read-all": new Set(),
  "PATCH notification-preferences": new Set([
    "new_follower_enabled",
    "comment_reply_enabled",
    "creator_release_enabled",
    "publication_updates_enabled",
  ]),
  "POST subscription-cancel": new Set(),
  "POST checkout": new Set([
    "purpose",
    "product_id",
    "provider",
    "idempotency_key",
  ]),
  "POST payouts": new Set(["amount", "currency", "payout_method_reference"]),
  "POST admin/stories": new Set([
    "title",
    "short_description",
    "synopsis",
    "genre_id",
    "language",
    "age_rating",
    "main_characters",
    "story_world",
    "themes",
    "story_type",
    "content_warnings",
  ]),
  "PATCH admin-story": new Set([
    "title",
    "short_description",
    "synopsis",
    "genre_id",
    "language",
    "age_rating",
    "main_characters",
    "story_world",
    "themes",
    "story_type",
    "content_warnings",
  ]),
  "POST admin-story-action": new Set(["reason"]),
  "DELETE admin-story": new Set(["reason"]),
  "POST admin-user-restrict": new Set(["reason"]),
  "POST admin-user-restore": new Set(),
  "POST admin-creator-verify": new Set(["verified", "reason"]),
  "POST admin-publication-review": new Set(["decision", "reason"]),
  "POST admin-moderation-decision": new Set(["decision", "reason"]),
  "POST admin-report-decision": new Set(["decision", "reason"]),
  "POST admin-payout-review": new Set(["decision", "reason"]),
  "PATCH admin-setting": new Set(["value", "reason"]),
};

interface Target {
  path: string;
  body?: Body;
  rule?: string;
  publicRead?: boolean;
}

export function cleanPlatformBody(body: Body, rule: string): Body | null {
  const allowed = writeFields[rule];
  if (!allowed) return null;
  if (Object.keys(body).some((key) => !allowed.has(key))) return null;
  if (rule === "POST checkout" && body.purpose !== "subscription") return null;
  return body;
}

function withQuery(path: string, search: URLSearchParams): string | null {
  const query = new URLSearchParams();
  for (const [key, value] of search) {
    if (!queryKeys.has(key)) return null;
    query.append(key, value.slice(0, 120));
  }
  return `${path}/${query.size ? `?${query}` : ""}`;
}

export function resolvePlatformTarget(
  method: Method,
  segments: string[],
  search: URLSearchParams,
): Target | null {
  const joined = segments.join("/");
  const id = segments[1];
  const third = segments[2];

  const exactGet = new Set([
    "me/watchlist",
    "me/continue-watching",
    "creators",
    "creators/me",
    "me/notifications",
    "me/notifications/unread-count",
    "me/notification-preferences",
    "me/conversations",
    "me/calls/incoming",
    "billing/plans",
    "billing/subscription",
    "billing/transactions",
    "creators/me/earnings",
    "creators/me/payouts",
    "me/entitlements",
    "admin/overview",
    "admin/access",
    "admin/stories",
    "admin/stories/options",
    "admin/users",
    "admin/creators",
    "admin/movies",
    "admin/moderation",
    "admin/reports",
    "admin/ai/jobs",
    "admin/billing/transactions",
    "admin/billing/overview",
    "admin/billing/plans",
    "admin/billing/earnings",
    "admin/billing/subscriptions",
    "admin/billing/credits",
    "admin/payouts",
    "admin/analytics",
    "admin/genres",
    "admin/staff",
    "admin/settings",
    "admin/audit-logs",
    "admin/system/health",
  ]);
  if (method === "GET" && exactGet.has(joined)) {
    const path = withQuery(joined, search);
    return path
      ? { path, ...(joined === "creators" ? { publicRead: true } : {}) }
      : null;
  }

  if (method === "GET" && isStableId(id ?? "")) {
    if (
      (segments[0] === "series" && third === "seasons") ||
      (segments[0] === "seasons" && third === "episodes") ||
      (segments[0] === "creators" &&
        (!third ||
          ["movies", "stories", "followers", "following"].includes(third))) ||
      (segments[0] === "comments" && third === "replies") ||
      (segments[0] === "movies" && ["comments", "reviews"].includes(third))
    ) {
      const path = withQuery(joined, search);
      return path ? { path, publicRead: true } : null;
    }
  }

  if (
    segments[0] === "stories" &&
    isStableId(id ?? "") &&
    ["likes", "comments", "readers"].includes(third ?? "")
  ) {
    if (method === "GET") return { path: `${joined}/`, publicRead: true };
    if (third === "readers") return null;
    if (method === "POST")
      return {
        path: `${joined}/`,
        rule: third === "likes" ? "POST story-like" : "POST story-comments",
      };
    if (method === "DELETE" && third === "likes") return { path: `${joined}/` };
  }

  if (
    segments[0] === "admin" &&
    segments[1] === "users" &&
    isStableId(id ?? "")
  ) {
    if (segments.length === 3 && method === "GET")
      return { path: `${joined}/` };
    if (
      segments.length === 4 &&
      method === "POST" &&
      segments[3] === "restrict"
    )
      return { path: `${joined}/`, rule: "POST admin-user-restrict" };
    if (segments.length === 4 && method === "POST" && segments[3] === "restore")
      return { path: `${joined}/`, rule: "POST admin-user-restore" };
  }
  if (
    segments[0] === "admin" &&
    segments[1] === "creators" &&
    isStableId(id ?? "") &&
    segments[3] === "verify" &&
    method === "POST"
  )
    return { path: `${joined}/`, rule: "POST admin-creator-verify" };
  if (
    segments[0] === "admin" &&
    segments[1] === "movies" &&
    isStableId(id ?? "") &&
    segments.length === 3 &&
    method === "GET"
  )
    return { path: `${joined}/` };
  if (
    segments[0] === "admin" &&
    segments[1] === "publications" &&
    isStableId(id ?? "") &&
    segments[2] === "review" &&
    method === "POST"
  )
    return { path: `${joined}/`, rule: "POST admin-publication-review" };
  if (
    segments[0] === "admin" &&
    segments[1] === "moderation" &&
    isStableId(id ?? "") &&
    segments[2] === "decision" &&
    method === "POST"
  )
    return { path: `${joined}/`, rule: "POST admin-moderation-decision" };
  if (
    segments[0] === "admin" &&
    segments[1] === "reports" &&
    isStableId(id ?? "") &&
    segments[2] === "decision" &&
    method === "POST"
  )
    return { path: `${joined}/`, rule: "POST admin-report-decision" };
  if (
    segments[0] === "admin" &&
    segments[1] === "payouts" &&
    isStableId(id ?? "") &&
    segments[2] === "review" &&
    method === "POST"
  )
    return { path: `${joined}/`, rule: "POST admin-payout-review" };
  if (
    segments[0] === "admin" &&
    segments[1] === "settings" &&
    segments.length === 3 &&
    method === "PATCH"
  )
    return { path: `${joined}/`, rule: "PATCH admin-setting" };

  if (joined === "me/calls" && method === "POST")
    return { path: `${joined}/`, rule: "POST calls" };
  if (
    segments[0] === "me" &&
    segments[1] === "calls" &&
    isStableId(segments[2] ?? "")
  ) {
    if (segments.length === 3 && method === "GET")
      return { path: `${joined}/` };
    if (
      segments.length === 4 &&
      method === "POST" &&
      ["accept", "reject", "end"].includes(segments[3] ?? "")
    )
      return { path: `${joined}/`, rule: "POST call-action" };
    if (segments.length === 4 && segments[3] === "signals") {
      if (method === "GET") return { path: `${joined}/` };
      if (method === "POST")
        return { path: `${joined}/`, rule: "POST call-signal" };
    }
  }
  if (
    segments[0] === "stories" &&
    isStableId(id ?? "") &&
    segments[2] === "chapters" &&
    isStableId(segments[3] ?? "") &&
    segments[4] === "presence" &&
    segments.length === 5 &&
    method === "POST"
  )
    return {
      path: `${joined}/`,
      rule: "POST reader-presence",
    };
  if (
    segments[0] === "story-comments" &&
    isStableId(id ?? "") &&
    segments[2] === "likes" &&
    segments.length === 3 &&
    ["POST", "DELETE"].includes(method)
  )
    return {
      path: `${joined}/`,
      ...(method === "POST" ? { rule: "POST story-comment-like" } : {}),
    };
  if (
    segments[0] === "story-comments" &&
    isStableId(id ?? "") &&
    segments.length === 2 &&
    method === "DELETE"
  )
    return { path: `${joined}/` };

  if (joined === "me/conversations" && method === "POST")
    return { path: `${joined}/`, rule: "POST conversations" };
  if (
    segments[0] === "me" &&
    segments[1] === "conversations" &&
    isStableId(segments[2] ?? "") &&
    segments[3] === "messages"
  ) {
    if (method === "GET") return { path: `${joined}/` };
    if (method === "POST")
      return { path: `${joined}/`, rule: "POST conversation-message" };
  }

  if (method === "POST" && joined === "me/watchlist")
    return { path: `${joined}/`, rule: "POST me/watchlist" };
  if (method === "PUT" && joined === "me/watch-progress")
    return { path: `${joined}/`, rule: "PUT me/watch-progress" };
  if (
    method === "DELETE" &&
    segments[0] === "me" &&
    ["watchlist", "watch-progress"].includes(id ?? "") &&
    isStableId(third ?? "")
  )
    return { path: `${joined}/` };

  if (joined === "creators/me" && method === "PATCH")
    return { path: `${joined}/`, rule: "PATCH creators/me" };
  if (
    segments[0] === "creators" &&
    isStableId(id ?? "") &&
    third === "follow"
  ) {
    if (method === "POST")
      return { path: `${joined}/`, rule: "POST creator-follow" };
    if (method === "DELETE") return { path: `${joined}/` };
  }
  if (
    method === "POST" &&
    segments[0] === "creators" &&
    isStableId(id ?? "") &&
    third === "report"
  )
    return { path: `${joined}/`, rule: "POST creator-report" };

  if (
    method === "POST" &&
    segments[0] === "movies" &&
    isStableId(id ?? "") &&
    third === "comments"
  )
    return { path: `${joined}/`, rule: "POST movie-comments" };
  if (segments[0] === "comments" && isStableId(id ?? "")) {
    if (segments.length === 2 && ["PATCH", "DELETE"].includes(method))
      return {
        path: `${joined}/`,
        ...(method === "PATCH" ? { rule: "PATCH comment-detail" } : {}),
      };
    if (method === "POST" && third === "report")
      return { path: `${joined}/`, rule: "POST comment-report" };
  }

  if (
    method === "POST" &&
    segments[0] === "movies" &&
    isStableId(id ?? "") &&
    third === "reviews"
  )
    return { path: `${joined}/`, rule: "POST movie-reviews" };
  if (segments[0] === "reviews" && isStableId(id ?? "")) {
    if (segments.length === 2 && ["PATCH", "DELETE"].includes(method))
      return {
        path: `${joined}/`,
        ...(method === "PATCH" ? { rule: "PATCH review-detail" } : {}),
      };
    if (method === "POST" && third === "report")
      return { path: `${joined}/`, rule: "POST review-report" };
  }

  if (
    method === "POST" &&
    segments[0] === "me" &&
    segments[1] === "notifications" &&
    isStableId(segments[2] ?? "") &&
    segments[3] === "read"
  )
    return { path: `${joined}/`, rule: "POST notification-read" };
  if (method === "POST" && joined === "me/notifications/mark-all-read")
    return { path: `${joined}/`, rule: "POST notifications-read-all" };
  if (method === "PATCH" && joined === "me/notification-preferences")
    return { path: `${joined}/`, rule: "PATCH notification-preferences" };

  if (method === "POST" && joined === "billing/subscription/cancel")
    return { path: `${joined}/`, rule: "POST subscription-cancel" };
  if (method === "POST" && joined === "billing/checkout")
    return { path: `${joined}/`, rule: "POST checkout" };
  if (method === "POST" && joined === "creators/me/payouts")
    return { path: `${joined}/`, rule: "POST payouts" };

  if (joined === "admin/stories" && method === "POST")
    return { path: `${joined}/`, rule: "POST admin/stories" };
  if (
    segments[0] === "admin" &&
    segments[1] === "stories" &&
    isStableId(segments[2] ?? "")
  ) {
    if (segments.length === 3 && method === "GET")
      return { path: `${joined}/` };
    if (segments.length === 3 && method === "PATCH")
      return { path: `${joined}/`, rule: "PATCH admin-story" };
    if (segments.length === 3 && method === "DELETE")
      return { path: `${joined}/`, rule: "DELETE admin-story" };
    if (
      segments.length === 4 &&
      method === "POST" &&
      ["publish", "unpublish", "archive"].includes(segments[3] ?? "")
    )
      return { path: `${joined}/`, rule: "POST admin-story-action" };
  }

  return null;
}

async function handle(
  request: NextRequest,
  context: Context,
): Promise<NextResponse> {
  const method = request.method as Method;
  if (method !== "GET" && !hasValidCsrf(request))
    return invalidRequest(
      "The security check failed. Refresh and try again.",
      403,
    );

  const target = resolvePlatformTarget(
    method,
    (await context.params).path,
    request.nextUrl.searchParams,
  );
  if (!target)
    return invalidRequest("This platform request is not supported.", 404);

  let body: Body | undefined;
  if (method !== "GET" && (method !== "DELETE" || target.rule)) {
    try {
      const value = (await request.json()) as unknown;
      if (!value || typeof value !== "object" || Array.isArray(value))
        return invalidRequest("The request body is invalid.");
      const cleanedBody = cleanPlatformBody(value as Body, target.rule ?? "");
      if (!cleanedBody)
        return invalidRequest("The request contains unsupported fields.");
      body = cleanedBody;
    } catch {
      return invalidRequest("The request body is invalid.");
    }
  }

  try {
    const cookieStore = await cookies();
    const init: RequestInit = {
      method,
      ...(body
        ? {
            headers: { "content-type": "application/json" },
            body: JSON.stringify(body),
          }
        : {}),
    };
    const response =
      target.publicRead && !isAuthenticated(cookieStore)
        ? await fetch(apiUrl(target.path), {
            ...init,
            headers: { accept: "application/json", ...init.headers },
            cache: "no-store",
          })
        : await authenticatedRequest(cookieStore, target.path, init);
    if (!response.ok)
      return backendErrorResponse(
        response,
        "The platform request could not be completed.",
      );
    if (response.status === 204) return new NextResponse(null, { status: 204 });
    return NextResponse.json(await response.json(), {
      status: response.status,
    });
  } catch (error) {
    const status = error instanceof AuthenticationError ? error.status : 503;
    return invalidRequest(
      status === 401
        ? "Sign in to continue."
        : "DANIVIX is temporarily unavailable.",
      status,
    );
  }
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const PUT = handle;
export const DELETE = handle;
