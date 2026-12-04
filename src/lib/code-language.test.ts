import { describe, expect, it } from "vitest";

import {
  PLAIN_TEXT_LABEL,
  codeLanguageLabel,
  resolveCodeLanguage,
} from "@/lib/code-language";

function labelFor(language: string | null | undefined, fallback?: string) {
  return codeLanguageLabel(resolveCodeLanguage(language, fallback));
}

describe("resolveCodeLanguage", () => {
  it("matches full names regardless of case", () => {
    expect(labelFor("typescript")).toBe("TypeScript");
    expect(labelFor("TypeScript")).toBe("TypeScript");
    expect(labelFor("DOCKERFILE")).toBe("Dockerfile");
  });

  it("matches aliases", () => {
    expect(labelFor("ts")).toBe("TypeScript");
    expect(labelFor("js")).toBe("JavaScript");
    expect(labelFor("bash")).toBe("Shell");
    expect(labelFor("sh")).toBe("Shell");
    expect(labelFor("zsh")).toBe("Shell");
  });

  it("falls back to file extensions", () => {
    expect(labelFor("py")).toBe("Python");
    expect(labelFor(".rs")).toBe("Rust");
  });

  it("trims surrounding whitespace", () => {
    expect(labelFor("  ts  ")).toBe("TypeScript");
  });

  it("returns null (plain text) for empty or unknown languages", () => {
    expect(resolveCodeLanguage(null)).toBeNull();
    expect(resolveCodeLanguage("")).toBeNull();
    expect(resolveCodeLanguage("   ")).toBeNull();
    expect(resolveCodeLanguage("not-a-language")).toBeNull();
    expect(labelFor("not-a-language")).toBe(PLAIN_TEXT_LABEL);
  });

  it("treats plain-text names as plain text", () => {
    expect(resolveCodeLanguage("text")).toBeNull();
    expect(resolveCodeLanguage("Plain Text")).toBeNull();
    expect(resolveCodeLanguage("txt")).toBeNull();
  });

  it("uses the fallback only when the language is empty", () => {
    expect(labelFor(null, "shell")).toBe("Shell");
    expect(labelFor("  ", "shell")).toBe("Shell");
    expect(labelFor("python", "shell")).toBe("Python");
    expect(labelFor("not-a-language", "shell")).toBe(PLAIN_TEXT_LABEL);
  });
});
