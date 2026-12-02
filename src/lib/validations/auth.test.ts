import { describe, expect, it } from "vitest";

import { registerSchema, resetPasswordSchema, signInSchema } from "@/lib/validations/auth";
import { zodFieldErrors } from "@/lib/validations/form";

const validRegister = {
  name: "Ada Lovelace",
  email: "  Ada@Example.COM ",
  password: "correct-horse",
  confirmPassword: "correct-horse",
};

describe("registerSchema", () => {
  it("trims and lowercases the email", () => {
    const result = registerSchema.parse(validRegister);
    expect(result.email).toBe("ada@example.com");
  });

  it("reports mismatched passwords on confirmPassword", () => {
    const result = registerSchema.safeParse({ ...validRegister, confirmPassword: "nope" });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(zodFieldErrors(result.error)).toEqual({ confirmPassword: "Passwords do not match" });
  });

  it("rejects passwords outside the 8–72 character range", () => {
    for (const password of ["short", "x".repeat(73)]) {
      const result = registerSchema.safeParse({ ...validRegister, password, confirmPassword: password });
      expect(result.success).toBe(false);
    }
  });
});

describe("signInSchema", () => {
  it("returns one error per field", () => {
    const result = signInSchema.safeParse({ email: "not-an-email", password: "" });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(zodFieldErrors(result.error)).toEqual({
      email: "Enter a valid email address",
      password: "Password is required",
    });
  });
});

describe("resetPasswordSchema", () => {
  it("requires a 64-character hex token", () => {
    const base = { email: "ada@example.com", password: "correct-horse", confirmPassword: "correct-horse" };
    expect(resetPasswordSchema.safeParse({ ...base, token: "a".repeat(64) }).success).toBe(true);
    expect(resetPasswordSchema.safeParse({ ...base, token: "z".repeat(64) }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ ...base, token: "a".repeat(63) }).success).toBe(false);
  });
});
