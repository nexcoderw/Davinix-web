import { describe, expect, it } from "vitest";
import { safeReturnTo } from "./return-to";

describe("safeReturnTo", () => {
  it("preserves local paths and query strings", () => {
    expect(safeReturnTo("/account?tab=profile")).toBe("/account?tab=profile");
  });

  it.each([
    "https://attacker.test",
    "//attacker.test",
    "/\\attacker.test",
    "javascript:alert(1)",
  ])("rejects unsafe destination %s", (value) =>
    expect(safeReturnTo(value)).toBe("/account"),
  );
});
