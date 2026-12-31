import { defineConfig, devices } from "@playwright/test";

const engines = (process.env.ENGINES ?? "chromium").split(",");

export default defineConfig({
  testDir: "test/look",
  outputDir: "../../test-results/look",
  fullyParallel: true,
  workers: process.env.CI ? "100%" : 4,
  timeout: 120_000,
  reporter: process.env.CI
    ? [["dot"], ["html", { outputFolder: "../../test-results/look/report", open: "never" }]]
    : "list",
  globalSetup: "./test/look/setup.ts",
  use: { actionTimeout: 5_000, contextOptions: { reducedMotion: "reduce" } },
  projects: [
    { name: "chromium", use: devices["Desktop Chrome"] },
    { name: "firefox", use: devices["Desktop Firefox"] },
    { name: "webkit", use: devices["Desktop Safari"] },
  ].filter(({ name }) => engines.includes(name)),
});
