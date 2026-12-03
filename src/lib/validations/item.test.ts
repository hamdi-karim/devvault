import { describe, expect, it } from "vitest";

import { createItemSchema, updateItemSchema } from "@/lib/validations/item";

function parse(input: Record<string, unknown>) {
  return updateItemSchema.safeParse({ title: "useDebounce", ...input });
}

describe("updateItemSchema", () => {
  it("trims text and turns empty optional fields into null", () => {
    const result = parse({ title: "  useDebounce  ", description: "   ", content: "", language: " ts " });

    expect(result.success && result.data).toEqual({
      title: "useDebounce",
      description: null,
      content: null,
      language: "ts",
      url: null,
      tags: [],
    });
  });

  it("requires a non-blank title", () => {
    const result = parse({ title: "   " });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]).toMatchObject({ path: ["title"], message: "Title is required" });
  });

  it("accepts http(s) URLs", () => {
    const result = parse({ url: " https://react.dev/reference " });

    expect(result.success && result.data.url).toBe("https://react.dev/reference");
  });

  it.each(["not a url", "javascript:alert(1)", "ftp://example.com"])("rejects the URL %s", (url) => {
    const result = parse({ url });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["url"]);
  });

  it("trims and de-duplicates tags", () => {
    const result = parse({ tags: [" react", "hooks ", "react"] });

    expect(result.success && result.data.tags).toEqual(["react", "hooks"]);
  });

  it("rejects blank tags", () => {
    expect(parse({ tags: ["react", "  "] }).success).toBe(false);
  });
});

describe("createItemSchema", () => {
  function parseCreate(input: Record<string, unknown>) {
    return createItemSchema.safeParse({ type: "snippets", title: "useDebounce", ...input });
  }

  it("accepts the creatable types", () => {
    for (const type of ["snippets", "prompts", "commands", "notes"]) {
      expect(parseCreate({ type }).success).toBe(true);
    }
    expect(parseCreate({ type: "links", url: "https://react.dev" }).success).toBe(true);
  });

  it("rejects file, image and unknown types", () => {
    for (const type of ["files", "images", "widgets", undefined]) {
      const result = parseCreate({ type });
      expect(result.success).toBe(false);
      expect(result.error?.issues[0]?.path).toEqual(["type"]);
    }
  });

  it("requires a URL for links", () => {
    const result = parseCreate({ type: "links", url: "  " });

    expect(result.success).toBe(false);
    expect(result.error?.issues).toEqual([expect.objectContaining({ path: ["url"], message: "URL is required" })]);
  });

  it("reports a missing title and a missing link URL together", () => {
    const result = parseCreate({ type: "links", title: "" });

    expect(result.error?.issues.map((issue) => issue.path[0])).toEqual(["title", "url"]);
  });

  it("doesn't require a URL for other types", () => {
    const result = parseCreate({ type: "notes" });

    expect(result.success && result.data.url).toBeNull();
  });
});
