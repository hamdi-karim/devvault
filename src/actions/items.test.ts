import { beforeEach, describe, expect, it, vi } from "vitest";

import { createItem, deleteItem, updateItem } from "@/actions/items";
import {
  createItem as createItemInDb,
  deleteItem as deleteItemInDb,
  type ItemDetail,
  updateItem as updateItemInDb,
} from "@/lib/db/items";
import { requireUserId } from "@/lib/auth/session";

vi.mock("@/lib/auth/session", () => ({ requireUserId: vi.fn(async () => "user-1") }));
vi.mock("@/lib/db/items", () => ({ createItem: vi.fn(), updateItem: vi.fn(), deleteItem: vi.fn() }));

const detail = { id: "item-1", title: "useDebounce" } as ItemDetail;

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.mocked(requireUserId).mockResolvedValue("user-1");
});

describe("createItem", () => {
  it("creates the parsed input for the session user and returns the item", async () => {
    vi.mocked(createItemInDb).mockResolvedValue(detail);

    const result = await createItem({ type: "snippets", title: " useDebounce ", content: "x", tags: ["react", "react"] });

    expect(result).toEqual({ success: true, data: detail, error: null });
    expect(createItemInDb).toHaveBeenCalledWith("user-1", {
      type: "snippets",
      title: "useDebounce",
      description: null,
      content: "x",
      language: null,
      url: null,
      tags: ["react"],
    });
  });

  it("returns field errors without touching the database", async () => {
    const result = await createItem({ type: "links", title: "" });

    expect(result.success).toBe(false);
    expect(result.fieldErrors).toEqual({ title: "Title is required", url: "URL is required" });
    expect(createItemInDb).not.toHaveBeenCalled();
  });

  it("rejects types that can't be created", async () => {
    const result = await createItem({ type: "files", title: "report.pdf" });

    expect(result.fieldErrors).toEqual({ type: "Choose an item type" });
    expect(createItemInDb).not.toHaveBeenCalled();
  });

  it("stops when there is no session", async () => {
    vi.mocked(requireUserId).mockRejectedValue(new Error("NEXT_REDIRECT"));

    await expect(createItem({ type: "notes", title: "x" })).rejects.toThrow("NEXT_REDIRECT");
    expect(createItemInDb).not.toHaveBeenCalled();
  });

  it("returns a generic error when the type is missing or the create throws", async () => {
    const generic = { success: false, data: null, error: "Something went wrong. Please try again." };

    vi.mocked(createItemInDb).mockResolvedValue(null);
    expect(await createItem({ type: "notes", title: "x" })).toEqual(generic);
    expect(console.error).toHaveBeenCalledWith('Item create failed: system type "notes" not found');

    vi.mocked(createItemInDb).mockRejectedValue(new Error("db down"));
    expect(await createItem({ type: "notes", title: "x" })).toEqual(generic);
  });
});

describe("updateItem", () => {
  it("saves the parsed input for the session user and returns the item", async () => {
    vi.mocked(updateItemInDb).mockResolvedValue(detail);

    const result = await updateItem("item-1", { title: " useDebounce ", tags: ["react", "react"] });

    expect(result).toEqual({ success: true, data: detail, error: null });
    expect(updateItemInDb).toHaveBeenCalledWith("user-1", "item-1", {
      title: "useDebounce",
      description: null,
      content: null,
      language: null,
      url: null,
      tags: ["react"],
    });
  });

  it("returns field errors without touching the database", async () => {
    const result = await updateItem("item-1", { title: "", url: "nope" });

    expect(result.success).toBe(false);
    expect(result.fieldErrors).toEqual({
      title: "Title is required",
      url: "Enter a valid http(s) URL",
    });
    expect(updateItemInDb).not.toHaveBeenCalled();
  });

  it("rejects a missing item id", async () => {
    const result = await updateItem(42, { title: "x" });

    expect(result.success).toBe(false);
    expect(updateItemInDb).not.toHaveBeenCalled();
  });

  it("reports items that don't exist or belong to someone else", async () => {
    vi.mocked(updateItemInDb).mockResolvedValue(null);

    const result = await updateItem("someone-elses-item", { title: "x" });

    expect(result).toEqual({ success: false, data: null, error: "This item no longer exists." });
  });

  it("returns a generic error when the update throws", async () => {
    vi.mocked(updateItemInDb).mockRejectedValue(new Error("db down"));

    const result = await updateItem("item-1", { title: "x" });

    expect(result).toEqual({ success: false, data: null, error: "Something went wrong. Please try again." });
  });
});

describe("deleteItem", () => {
  it("deletes the item for the session user", async () => {
    vi.mocked(deleteItemInDb).mockResolvedValue(true);

    const result = await deleteItem("item-1");

    expect(result).toEqual({ success: true, data: { alreadyDeleted: false }, error: null });
    expect(deleteItemInDb).toHaveBeenCalledWith("user-1", "item-1");
  });

  it("stops when there is no session", async () => {
    vi.mocked(requireUserId).mockRejectedValue(new Error("NEXT_REDIRECT"));

    await expect(deleteItem("item-1")).rejects.toThrow("NEXT_REDIRECT");
    expect(deleteItemInDb).not.toHaveBeenCalled();
  });

  it.each([42, "", null])("rejects an invalid item id (%j)", async (id) => {
    const result = await deleteItem(id);

    expect(result).toEqual({ success: false, data: null, error: "This item no longer exists." });
    expect(deleteItemInDb).not.toHaveBeenCalled();
  });

  it("treats items that are already gone (or someone else's) as already deleted", async () => {
    vi.mocked(deleteItemInDb).mockResolvedValue(false);

    const result = await deleteItem("someone-elses-item");

    expect(result).toEqual({ success: true, data: { alreadyDeleted: true }, error: null });
  });

  it("returns a generic error when the delete throws", async () => {
    vi.mocked(deleteItemInDb).mockRejectedValue(new Error("db down"));

    const result = await deleteItem("item-1");

    expect(result).toEqual({ success: false, data: null, error: "Something went wrong. Please try again." });
  });
});
