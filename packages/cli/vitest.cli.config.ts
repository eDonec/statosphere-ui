import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    reporters: ["default", "./test/reporter.ts"],
    environment: "node",
    globals: true,
    globalSetup: ["test/cli/utils/setup.ts"],
    include: ["test/cli/tests/**/*.test.ts"],
    testTimeout: 120000,
    hookTimeout: 120000,
    isolate: false,
  },
});
