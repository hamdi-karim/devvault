import { describe, expect, it } from "vitest";

import { safeCallbackUrl } from "@/lib/auth/callback-url";

describe("safeCallbackUrl", () => {
  const origin = "https://devvault.app";

  it("defaults to the dashboard when no value is given", () => {
    expect(safeCallbackUrl(undefined)).toBe("/dashboard");
    expect(safeCallbackUrl("")).toBe("/dashboard");
  });

  it("keeps same-origin relative paths", () => {
    expect(safeCallbackUrl("/items/snippets?sort=recent")).toBe("/items/snippets?sort=recent");
  });

  it("reduces an absolute same-origin URL to its path", () => {
    expect(safeCallbackUrl(`${origin}/profile`, origin)).toBe("/profile");
  });

  it.each([
    "https://evil.example/phish",
    "//evil.example",
    "/\\evil.example",
    "javascript:alert(1)",
    "dashboard",
  ])("rejects open redirect %s", (value) => {
    expect(safeCallbackUrl(value, origin)).toBe("/dashboard");
  });

  it("rejects a different origin that shares the prefix", () => {
    expect(safeCallbackUrl(`${origin}.evil.example/profile`, origin)).toBe("/dashboard");
  });
});
