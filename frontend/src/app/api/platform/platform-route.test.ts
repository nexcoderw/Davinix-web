import { describe, expect, it } from "vitest";
import { cleanPlatformBody, resolvePlatformTarget } from "./[...path]/route";

const stableId = "123e4567-e89b-42d3-a456-426614174000";

describe("platform BFF allowlist", () => {
  it("maps documented community and billing reads", () => {
    expect(
      resolvePlatformTarget("GET", ["admin", "access"], new URLSearchParams()),
    ).toEqual({ path: "admin/access/" });
    expect(
      resolvePlatformTarget(
        "GET",
        ["creators", stableId, "movies"],
        new URLSearchParams({ page_size: "20" }),
      ),
    ).toEqual({
      path: `creators/${stableId}/movies/?page_size=20`,
      publicRead: true,
    });
    expect(
      resolvePlatformTarget(
        "GET",
        ["billing", "transactions"],
        new URLSearchParams(),
      ),
    ).toEqual({ path: "billing/transactions/" });
  });

  it("maps story reactions comments follows and messages", () => {
    expect(
      resolvePlatformTarget(
        "POST",
        ["stories", stableId, "chapters", stableId, "presence"],
        new URLSearchParams(),
      ),
    ).toEqual({
      path: `stories/${stableId}/chapters/${stableId}/presence/`,
      rule: "POST reader-presence",
    });
    expect(
      resolvePlatformTarget(
        "POST",
        ["stories", stableId, "likes"],
        new URLSearchParams(),
      ),
    ).toEqual({
      path: `stories/${stableId}/likes/`,
      rule: "POST story-like",
    });
    expect(
      resolvePlatformTarget(
        "POST",
        ["stories", stableId, "comments"],
        new URLSearchParams(),
      ),
    ).toEqual({
      path: `stories/${stableId}/comments/`,
      rule: "POST story-comments",
    });
    expect(
      resolvePlatformTarget(
        "POST",
        ["creators", stableId, "follow"],
        new URLSearchParams(),
      ),
    ).toEqual({
      path: `creators/${stableId}/follow/`,
      rule: "POST creator-follow",
    });
    expect(
      resolvePlatformTarget(
        "POST",
        ["me", "conversations"],
        new URLSearchParams(),
      ),
    ).toEqual({ path: "me/conversations/", rule: "POST conversations" });
    expect(
      resolvePlatformTarget("POST", ["me", "calls"], new URLSearchParams()),
    ).toEqual({ path: "me/calls/", rule: "POST calls" });
    expect(
      resolvePlatformTarget(
        "POST",
        ["me", "calls", stableId, "accept"],
        new URLSearchParams(),
      ),
    ).toEqual({
      path: `me/calls/${stableId}/accept/`,
      rule: "POST call-action",
    });
    expect(
      resolvePlatformTarget(
        "POST",
        ["me", "calls", stableId, "signals"],
        new URLSearchParams(),
      ),
    ).toEqual({
      path: `me/calls/${stableId}/signals/`,
      rule: "POST call-signal",
    });
  });

  it("rejects unapproved endpoints and query parameters", () => {
    expect(
      resolvePlatformTarget(
        "POST",
        ["billing", "webhooks", "sandbox"],
        new URLSearchParams(),
      ),
    ).toBeNull();
    expect(
      resolvePlatformTarget(
        "GET",
        ["credits", "wallet"],
        new URLSearchParams(),
      ),
    ).toBeNull();
    expect(
      resolvePlatformTarget(
        "GET",
        ["creators"],
        new URLSearchParams({ redirect: "https://evil.test" }),
      ),
    ).toBeNull();
  });

  it("removes authority from clients by rejecting unsupported write fields", () => {
    expect(
      cleanPlatformBody(
        { product_id: stableId, purpose: "credits", amount: "0" },
        "POST checkout",
      ),
    ).toBeNull();
    expect(
      cleanPlatformBody(
        {
          product_id: stableId,
          purpose: "credits",
          provider: "sandbox",
          idempotency_key: "retired-credit-purchase",
        },
        "POST checkout",
      ),
    ).toBeNull();
    expect(
      cleanPlatformBody({ movie_id: stableId }, "POST me/watchlist"),
    ).toEqual({ movie_id: stableId });
  });

  it("allowlists only the documented admin story operations", () => {
    expect(
      resolvePlatformTarget(
        "GET",
        ["admin", "stories"],
        new URLSearchParams({ status: "draft", page: "2" }),
      ),
    ).toEqual({ path: "admin/stories/?status=draft&page=2" });
    expect(
      resolvePlatformTarget(
        "PATCH",
        ["admin", "stories", stableId],
        new URLSearchParams(),
      ),
    ).toEqual({
      path: `admin/stories/${stableId}/`,
      rule: "PATCH admin-story",
    });
    expect(
      resolvePlatformTarget(
        "POST",
        ["admin", "stories", stableId, "publish"],
        new URLSearchParams(),
      ),
    ).toEqual({
      path: `admin/stories/${stableId}/publish/`,
      rule: "POST admin-story-action",
    });
    expect(
      cleanPlatformBody(
        { title: "Allowed", status: "published" },
        "PATCH admin-story",
      ),
    ).toBeNull();
    expect(
      resolvePlatformTarget(
        "POST",
        ["admin", "stories", stableId, "feature"],
        new URLSearchParams(),
      ),
    ).toBeNull();
  });
});
