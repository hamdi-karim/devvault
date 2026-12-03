import { describe, expect, it } from "vitest";

import { editableItemFields } from "@/lib/item-fields";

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
