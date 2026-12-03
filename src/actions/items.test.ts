import { beforeEach, describe, expect, it, vi } from "vitest";

import { updateItem } from "@/actions/items";
import { type ItemDetail, updateItem as updateItemInDb } from "@/lib/db/items";

vi.mock("@/lib/auth/session", () => ({ requireUserId: vi.fn(async () => "user-1") }));
vi.mock("@/lib/db/items", () => ({ updateItem: vi.fn() }));

const detail = { id: "item-1", title: "useDebounce" } as ItemDetail;

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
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
