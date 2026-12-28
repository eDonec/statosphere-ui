import { defineConfig, devices } from "@playwright/test";

const engines = (process.env.ENGINES ?? "chromium").split(",");

export default defineConfig({
  testDir: "test/browser",
  outputDir: "../../test-results/browser",
  fullyParallel: true,
  workers: process.env.CI ? "100%" : "75%",
  timeout: 10_000,
  expect: { timeout: 2_000 },
  reporter: [["list", { printSteps: false }], ["json", { outputFile: "../../test-results/browser.json" }]],
  use: { baseURL: "http://localhost:4321", contextOptions: { reducedMotion: "reduce" } },
  webServer: { command: "node test/serve.ts", url: "http://localhost:4321/button/Plain/", reuseExistingServer: false },
  projects: [
    { name: "chromium", use: devices["Desktop Chrome"] },
    { name: "firefox", use: devices["Desktop Firefox"] },
    { name: "webkit", use: devices["Desktop Safari"] },
  ].filter(({ name }) => engines.includes(name)),
});
