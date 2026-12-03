import { describe, expect, it } from "vitest";

import { formatTags, parseTags } from "@/lib/tags";

describe("parseTags", () => {
  it("splits on commas and trims each tag", () => {
    expect(parseTags(" react,hooks ,  typescript ")).toEqual(["react", "hooks", "typescript"]);
  });

  it("drops empty entries and duplicates", () => {
    expect(parseTags("react,, ,react, hooks,")).toEqual(["react", "hooks"]);
  });

  it("returns no tags for blank input", () => {
    expect(parseTags("   ")).toEqual([]);
  });
});

describe("formatTags", () => {
  it("joins tags for the comma-separated input", () => {
    expect(formatTags(["react", "hooks"])).toBe("react, hooks");
    expect(parseTags(formatTags(["react", "hooks"]))).toEqual(["react", "hooks"]);
  });
});
