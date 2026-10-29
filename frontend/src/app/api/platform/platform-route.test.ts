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
      cleanPlatformBody({ movie_id: stableId }, "POST me/watchlist"),
    ).toEqual({ movie_id: stableId });
  });
});
