import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "./proxy";

describe("protected route proxy", () => {
  it("redirects an unauthenticated account request with a safe return path", () => {
    const response = proxy(
      new NextRequest("https://danivix.test/account?tab=profile"),
    );
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "https://danivix.test/login?returnTo=%2Faccount%3Ftab%3Dprofile",
    );
  });

  it("allows a request carrying an HttpOnly session cookie", () => {
    const request = new NextRequest("https://danivix.test/account", {
      headers: { cookie: "dav_access=opaque" },
    });
    expect(proxy(request).headers.get("x-middleware-next")).toBe("1");
  });
});
