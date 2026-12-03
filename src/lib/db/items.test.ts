import { describe, expect, it, vi } from "vitest";

import { db } from "@/lib/db";
import { getItemDetail } from "@/lib/db/items";

vi.mock("@/lib/db", () => ({ db: { item: { findFirst: vi.fn() } } }));

const row = {
  id: "item-1",
  title: "useDebounce hook",
  description: "Debounce a value",
  contentType: "TEXT" as const,
  content: "export function useDebounce() {}",
  language: "typescript",
  url: null,
  fileName: null,
  isFavorite: true,
  isPinned: false,
  createdAt: new Date("2026-08-21T10:00:00Z"),
  updatedAt: new Date("2026-10-04T12:30:00Z"),
  type: { slug: "snippets", name: "Snippet", icon: "Code", color: "#3b82f6" },
  tags: [{ name: "hooks" }, { name: "react" }],
  collections: [
    { collection: { id: "col-1", name: "Interview Prep" } },
    { collection: { id: "col-2", name: "React Patterns" } },
  ],
};

describe("getItemDetail", () => {
  it("only looks up the item among the user's own items", async () => {
    vi.mocked(db.item.findFirst).mockResolvedValue(null);

    await getItemDetail("user-1", "item-1");

    expect(db.item.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: "item-1", userId: "user-1" } }),
    );
  });

  it("returns null when the item is missing or belongs to another user", async () => {
    vi.mocked(db.item.findFirst).mockResolvedValue(null);

    expect(await getItemDetail("user-1", "someone-elses-item")).toBeNull();
  });

  it("flattens tags and collections and serializes dates", async () => {
    vi.mocked(db.item.findFirst).mockResolvedValue(row as never);

    const item = await getItemDetail("user-1", "item-1");

    expect(item).toMatchObject({
      id: "item-1",
      language: "typescript",
      isFavorite: true,
      createdAt: "2026-08-21T10:00:00.000Z",
      updatedAt: "2026-10-04T12:30:00.000Z",
      type: { slug: "snippets", name: "Snippet", icon: "Code", color: "#3b82f6" },
      tags: ["hooks", "react"],
      collections: [
        { id: "col-1", name: "Interview Prep" },
        { id: "col-2", name: "React Patterns" },
      ],
    });
  });
});
