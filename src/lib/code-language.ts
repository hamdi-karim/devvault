// Maps an item's free-text `language` (e.g. "ts", "bash", "Dockerfile") to a
// CodeMirror language description. The description's `load()` fetches the
// parser lazily, so only languages that are actually shown get downloaded.
// Only import this from the lazily loaded editor: it pulls in CodeMirror.

import { LanguageDescription } from "@codemirror/language";
import { languages } from "@codemirror/language-data";

export const PLAIN_TEXT_LABEL = "Plain text";

// Names users type for "no highlighting". "text" is also a LaTeX file
// extension in language-data, so these are checked first.
const PLAIN_TEXT_NAMES = new Set(["text", "txt", "plain", "plaintext", "plain text"]);

// Exact name/alias match (case-insensitive), then file extension ("py", ".rs").
// No fuzzy matching: it finds names inside words ("text" contains "tex" → LaTeX).
function matchLanguage(name: string): LanguageDescription | null {
  if (PLAIN_TEXT_NAMES.has(name.toLowerCase())) return null;

  const byName = LanguageDescription.matchLanguageName(languages, name, false);
  if (byName) return byName;

  const extension = name.toLowerCase().replace(/^\./, "");
  return languages.find((language) => language.extensions.includes(extension)) ?? null;
}

// The item's language when set, otherwise the fallback; null means plain text.
// An unknown language stays plain text rather than using the fallback.
export function resolveCodeLanguage(
  language: string | null | undefined,
  fallback?: string,
): LanguageDescription | null {
  const name = language?.trim() || fallback?.trim();
  return name ? matchLanguage(name) : null;
}

export function codeLanguageLabel(language: LanguageDescription | null): string {
  return language?.name ?? PLAIN_TEXT_LABEL;
}
