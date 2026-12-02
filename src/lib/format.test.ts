import { describe, expect, it } from "vitest";

import { formatDate, formatRelativeTime, getInitials, pluralize } from "@/lib/format";

describe("formatRelativeTime", () => {
  const now = Date.parse("2026-12-02T12:00:00Z");

  it.each([
    ["2026-12-02T11:59:30Z", "now"],
    ["2026-12-02T11:58:00Z", "2m"],
    ["2026-12-02T09:00:00Z", "3h"],
    ["2026-11-29T12:00:00Z", "3d"],
  ])("formats %s as %s", (date, expected) => {
    expect(formatRelativeTime(date, now)).toBe(expected);
  });

  it("treats future dates as now", () => {
    expect(formatRelativeTime("2026-12-03T12:00:00Z", now)).toBe("now");
  });
});

describe("formatDate", () => {
  it("formats in UTC regardless of the local time zone", () => {
    expect(formatDate(new Date("2026-11-24T23:30:00Z"))).toBe("November 24, 2026");
  });
});

describe("getInitials", () => {
  it.each([
    ["Brad Traversy", "BT"],
    ["  ada   lovelace  ", "AL"],
    ["Mary Jane Watson", "MJ"],
    ["Cher", "C"],
    ["", "?"],
    [null, "?"],
    [undefined, "?"],
  ])("returns initials for %j", (name, expected) => {
    expect(getInitials(name)).toBe(expected);
  });
});

describe("pluralize", () => {
  it.each([
    [0, "0 items"],
    [1, "1 item"],
    [3, "3 items"],
  ])("pluralizes %i", (count, expected) => {
    expect(pluralize(count, "item")).toBe(expected);
  });
});
