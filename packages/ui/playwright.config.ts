import { createHash } from "node:crypto";
import { defineConfig, devices } from "@playwright/test";

const port = process.env.PORT ?? `${20_000 + (createHash("sha256").update(import.meta.dirname).digest().readUInt16BE() % 20_000)}`;
const address = `http://localhost:${port}`;
const engines = (process.env.ENGINES ?? "chromium").split(",");
const software = process.platform === "linux";

export default defineConfig({
  testDir: "test/browser",
  outputDir: "../../test-results/browser",
  fullyParallel: true,
  workers: !process.env.CI ? "50%" : engines.includes("webkit") && process.env.MOTION === "normal" ? 2 : "100%",
  timeout: 10_000,
  expect: { timeout: 2_000 },
  reporter: [[process.env.CI ? "dot" : "list"], ["../../parity/tests/reporters/playwright.ts"], ["./test/waiting.ts"]],
  use: { baseURL: address, contextOptions: { reducedMotion: process.env.MOTION === "normal" ? "no-preference" : "reduce" } },
  globalSetup: software && engines.includes("webkit") ? "./test/warm.ts" : undefined,
  webServer: { command: `node test/serve.ts ${port}`, url: `${address}/button/Plain/`, reuseExistingServer: false },
  projects: [
    { name: "chromium", use: devices["Desktop Chrome"] },
    { name: "firefox", use: devices["Desktop Firefox"] },
    { name: "webkit", use: { ...devices["Desktop Safari"], ...(software && { deviceScaleFactor: 1 }) } },
  ].filter(({ name }) => engines.includes(name)),
});
