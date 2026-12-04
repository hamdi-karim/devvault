import { describe, expect, it } from "vitest";

import {
  creatableContentType,
  creatableItemFields,
  defaultCreatableType,
  editableItemFields,
  fallbackLanguageForType,
  isCodeItemType,
} from "@/lib/item-fields";

describe("editableItemFields", () => {
  it.each([
    ["snippets", "TEXT", { content: true, language: true, url: false }],
    ["commands", "TEXT", { content: true, language: true, url: false }],
    ["prompts", "TEXT", { content: true, language: false, url: false }],
    ["notes", "TEXT", { content: true, language: false, url: false }],
    ["links", "URL", { content: false, language: false, url: true }],
    ["files", "FILE", { content: false, language: false, url: false }],
  ] as const)("%s", (slug, contentType, expected) => {
    expect(editableItemFields({ contentType, type: { slug } })).toEqual(expected);
  });
});

describe("creatableContentType", () => {
  it("reads the content type from the system types", () => {
    expect(creatableContentType("links")).toBe("URL");
    for (const slug of ["snippets", "prompts", "commands", "notes"] as const) {
      expect(creatableContentType(slug)).toBe("TEXT");
    }
  });
});

describe("creatableItemFields", () => {
  it("matches the edit rules for the same type", () => {
    expect(creatableItemFields("commands")).toEqual({ content: true, language: true, url: false });
    expect(creatableItemFields("notes")).toEqual({ content: true, language: false, url: false });
    expect(creatableItemFields("links")).toEqual({ content: false, language: false, url: true });
  });
});

describe("defaultCreatableType", () => {
  it.each([
    ["/items/commands", "commands"],
    ["/items/links", "links"],
    ["/items/notes/", "notes"],
  ])("uses the type of %s", (pathname, expected) => {
    expect(defaultCreatableType(pathname)).toBe(expected);
  });

  it.each(["/dashboard", "/profile", "/items/files", "/items/images", "/items/widgets", "/items", "/items/commands/extra", null])(
    "falls back to snippets on %s",
    (pathname) => {
      expect(defaultCreatableType(pathname)).toBe("snippets");
    },
  );
});

describe("isCodeItemType", () => {
  it("is true only for snippets and commands", () => {
    expect(isCodeItemType("snippets")).toBe(true);
    expect(isCodeItemType("commands")).toBe(true);
    for (const slug of ["prompts", "notes", "links", "files", "images", "unknown"]) {
      expect(isCodeItemType(slug)).toBe(false);
    }
  });
});

describe("fallbackLanguageForType", () => {
  it("renders commands as shell and nothing else", () => {
    expect(fallbackLanguageForType("commands")).toBe("shell");
    expect(fallbackLanguageForType("snippets")).toBeUndefined();
    expect(fallbackLanguageForType("notes")).toBeUndefined();
  });
});
