import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    exclude: [...configDefaults.exclude, "**/fixtures/**", "test/cli/**"],
    testTimeout: 8000,
  },
});
