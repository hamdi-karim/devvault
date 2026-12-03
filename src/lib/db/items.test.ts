import { describe, expect, it, vi } from "vitest";

import { db } from "@/lib/db";
import { createItem, deleteItem, getItemDetail, updateItem } from "@/lib/db/items";

vi.mock("@/lib/db", () => ({
  db: {
    item: { findFirst: vi.fn(), create: vi.fn(), update: vi.fn(), deleteMany: vi.fn() },
    itemType: { findFirst: vi.fn() },
  },
}));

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

describe("createItem", () => {
  const input = {
    type: "snippets" as const,
    title: "useDebounce",
    description: "Debounce a value",
    content: "export const x = 1;",
    language: "ts",
    url: "https://example.com",
    tags: ["react", "hooks"],
  };

  it("returns null without creating when the system type is missing", async () => {
    vi.mocked(db.itemType.findFirst).mockResolvedValue(null);

    expect(await createItem("user-1", input)).toBeNull();
    expect(db.itemType.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { slug: "snippets", isSystem: true } }),
    );
    expect(db.item.create).not.toHaveBeenCalled();
  });

  it("creates the item for the user with only its type's fields and links its tags", async () => {
    vi.mocked(db.itemType.findFirst).mockResolvedValue({ id: "type-snippets", slug: "snippets" } as never);
    vi.mocked(db.item.create).mockResolvedValue(row as never);

    const item = await createItem("user-1", input);

    expect(db.item.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: {
          userId: "user-1",
          typeId: "type-snippets",
          contentType: "TEXT",
          title: "useDebounce",
          description: "Debounce a value",
          content: "export const x = 1;",
          language: "ts",
          url: null,
          lastUsedAt: expect.any(Date),
          tags: {
            connectOrCreate: [
              { where: { userId_name: { userId: "user-1", name: "react" } }, create: { name: "react", userId: "user-1" } },
              { where: { userId_name: { userId: "user-1", name: "hooks" } }, create: { name: "hooks", userId: "user-1" } },
            ],
          },
        },
      }),
    );
    expect(item).toMatchObject({ id: "item-1", tags: ["hooks", "react"], createdAt: "2026-08-21T10:00:00.000Z" });
  });

  it("drops the language for prompts and notes", async () => {
    vi.mocked(db.itemType.findFirst).mockResolvedValue({ id: "type-notes", slug: "notes" } as never);
    vi.mocked(db.item.create).mockResolvedValue(row as never);

    await createItem("user-1", { ...input, type: "notes" });

    const { data } = vi.mocked(db.item.create).mock.calls[0][0];
    expect(data).toMatchObject({ contentType: "TEXT", content: "export const x = 1;", language: null, url: null });
  });

  it("stores links as URL items without content", async () => {
    vi.mocked(db.itemType.findFirst).mockResolvedValue({ id: "type-links", slug: "links" } as never);
    vi.mocked(db.item.create).mockResolvedValue(row as never);

    await createItem("user-1", { ...input, type: "links" });

    const { data } = vi.mocked(db.item.create).mock.calls[0][0];
    expect(data).toMatchObject({ contentType: "URL", content: null, language: null, url: "https://example.com" });
  });
});

describe("updateItem", () => {
  const input = {
    title: "useDebounce",
    description: null,
    content: "export const x = 1;",
    language: "ts",
    url: "https://example.com",
    tags: ["react", "hooks"],
  };

  it("returns null without updating when the user doesn't own the item", async () => {
    vi.mocked(db.item.findFirst).mockResolvedValue(null);

    expect(await updateItem("user-1", "someone-elses-item", input)).toBeNull();
    expect(db.item.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: "someone-elses-item", userId: "user-1" } }),
    );
    expect(db.item.update).not.toHaveBeenCalled();
  });

  it("writes only the fields the item's type can edit and replaces its tags", async () => {
    vi.mocked(db.item.findFirst).mockResolvedValue({ contentType: "TEXT", type: { slug: "snippets" } } as never);
    vi.mocked(db.item.update).mockResolvedValue(row as never);

    const item = await updateItem("user-1", "item-1", input);

    expect(db.item.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: "item-1", userId: "user-1" },
        data: {
          title: "useDebounce",
          description: null,
          content: "export const x = 1;",
          language: "ts",
          tags: {
            set: [],
            connectOrCreate: [
              { where: { userId_name: { userId: "user-1", name: "react" } }, create: { name: "react", userId: "user-1" } },
              { where: { userId_name: { userId: "user-1", name: "hooks" } }, create: { name: "hooks", userId: "user-1" } },
            ],
          },
        },
      }),
    );
    expect(item).toMatchObject({ id: "item-1", tags: ["hooks", "react"] });
  });

  it("only writes the URL for links", async () => {
    vi.mocked(db.item.findFirst).mockResolvedValue({ contentType: "URL", type: { slug: "links" } } as never);
    vi.mocked(db.item.update).mockResolvedValue(row as never);

    await updateItem("user-1", "item-1", input);

    const { data } = vi.mocked(db.item.update).mock.calls[0][0];
    expect(data).toMatchObject({ url: "https://example.com" });
    expect(data).not.toHaveProperty("content");
    expect(data).not.toHaveProperty("language");
  });
});

describe("deleteItem", () => {
  it("only deletes the item among the user's own items", async () => {
    vi.mocked(db.item.deleteMany).mockResolvedValue({ count: 1 });

    await expect(deleteItem("user-1", "item-1")).resolves.toBe(true);
    expect(db.item.deleteMany).toHaveBeenCalledWith({ where: { id: "item-1", userId: "user-1" } });
  });

  it("returns false when nothing was deleted", async () => {
    vi.mocked(db.item.deleteMany).mockResolvedValue({ count: 0 });

    await expect(deleteItem("user-1", "someone-elses-item")).resolves.toBe(false);
  });
});
