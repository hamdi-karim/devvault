import { describe, expect, it } from "vitest";

import { isHttpUrl } from "@/lib/url";

describe("isHttpUrl", () => {
  it.each(["https://react.dev/learn", "http://localhost:3000/items"])("accepts %s", (url) => {
    expect(isHttpUrl(url)).toBe(true);
  });

  it.each([
    "javascript:alert(1)",
    "JAVASCRIPT:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "ftp://example.com/file",
    "/relative/path",
    "not a url",
    "",
  ])("rejects %s", (url) => {
    expect(isHttpUrl(url)).toBe(false);
  });
});
