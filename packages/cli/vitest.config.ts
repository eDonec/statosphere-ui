import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    reporters: ["default", "./test/reporter.ts"],
    exclude: [...configDefaults.exclude, "**/fixtures/**", "test/cli/**"],
    testTimeout: 8000,
  },
});
