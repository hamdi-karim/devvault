import { defineConfig } from "vitest/config";

// Unit tests for server actions and utilities only (no component tests).
export default defineConfig({
  resolve: {
    // Resolves the `@/*` alias from tsconfig.json.
    tsconfigPaths: true,
  },
  test: {
    environment: "node",
    include: ["src/actions/**/*.test.ts", "src/lib/**/*.test.ts"],
    // Clear call history and per-test implementations of vi.fn() mocks, and restore vi.spyOn() spies.
    mockReset: true,
    restoreMocks: true,
    unstubEnvs: true,
  },
});
