// True for absolute http(s) URLs only, so user-supplied links never render
// as `javascript:` or other script-capable hrefs.
export function isHttpUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value);
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}
