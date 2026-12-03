// "react, hooks ,, react" → ["react", "hooks"]: trimmed, no empties, no duplicates.
export function parseTags(input: string): string[] {
  const tags = input
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
  return [...new Set(tags)];
}

export function formatTags(tags: string[]): string {
  return tags.join(", ");
}
