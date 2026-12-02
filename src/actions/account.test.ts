import { beforeEach, describe, expect, it, vi } from "vitest";

import { changePasswordAction, deleteAccountAction } from "@/actions/account";
import { signOut } from "@/auth";
import { changePassword } from "@/lib/auth/change-password";
import { deleteUser } from "@/lib/db/users";
import { checkRateLimit } from "@/lib/rate-limit";

// Server-only dependencies are mocked so tests never touch Auth.js, Prisma or Upstash.
vi.mock("@/auth", () => ({ signOut: vi.fn() }));
vi.mock("@/lib/auth/session", () => ({ requireUserId: vi.fn(async () => "user-1") }));
vi.mock("@/lib/auth/change-password", () => ({ changePassword: vi.fn() }));
vi.mock("@/lib/db/users", () => ({ deleteUser: vi.fn() }));
vi.mock("@/lib/rate-limit", () => ({
  checkRateLimit: vi.fn(),
  rateLimitMessage: () => "Too many attempts.",
}));

const validInput = {
  currentPassword: "old-password",
  password: "new-password",
  confirmPassword: "new-password",
};

beforeEach(() => {
  vi.mocked(checkRateLimit).mockResolvedValue({ success: true, remaining: 4, reset: 0 });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("changePasswordAction", () => {
  it("changes the password for the session user", async () => {
    vi.mocked(changePassword).mockResolvedValue("ok");

    const result = await changePasswordAction(validInput);

    expect(result).toEqual({ success: true, data: null, error: null });
    expect(changePassword).toHaveBeenCalledWith("user-1", "old-password", "new-password");
  });

  it("returns field errors for invalid input without calling the database", async () => {
    const result = await changePasswordAction({ ...validInput, confirmPassword: "different" });

    expect(result.success).toBe(false);
    expect(result.fieldErrors).toEqual({ confirmPassword: "Passwords do not match" });
    expect(changePassword).not.toHaveBeenCalled();
  });

  it("stops when rate limited", async () => {
    vi.mocked(checkRateLimit).mockResolvedValue({ success: false, remaining: 0, reset: Date.now() + 60_000 });

    const result = await changePasswordAction(validInput);

    expect(result).toEqual({ success: false, data: null, error: "Too many attempts." });
    expect(changePassword).not.toHaveBeenCalled();
  });

  it("flags a wrong current password", async () => {
    vi.mocked(changePassword).mockResolvedValue("wrong-password");

    const result = await changePasswordAction(validInput);

    expect(result.fieldErrors).toEqual({ currentPassword: "Current password is incorrect" });
  });

  it("rejects accounts without a password", async () => {
    vi.mocked(changePassword).mockResolvedValue("no-password");

    const result = await changePasswordAction(validInput);

    expect(result.error).toBe("This account has no password to change.");
  });

  it("returns a generic error when the change throws", async () => {
    vi.mocked(changePassword).mockRejectedValue(new Error("db down"));

    const result = await changePasswordAction(validInput);

    expect(result).toEqual({ success: false, data: null, error: "Something went wrong. Please try again." });
  });
});

describe("deleteAccountAction", () => {
  it("deletes the session user and signs out", async () => {
    await deleteAccountAction();

    expect(deleteUser).toHaveBeenCalledWith("user-1");
    expect(signOut).toHaveBeenCalledWith({ redirectTo: "/sign-in" });
  });

  it("does not sign out when deletion fails", async () => {
    vi.mocked(deleteUser).mockRejectedValue(new Error("db down"));

    const result = await deleteAccountAction();

    expect(result.success).toBe(false);
    expect(signOut).not.toHaveBeenCalled();
  });
});
