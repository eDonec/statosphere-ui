import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { defineConfig, devices } from "@playwright/test";

const port = process.env.PORT ?? `${40_000 + (createHash("sha256").update(import.meta.dirname).digest().readUInt16BE() % 9_000)}`;
const baseURL = `http://localhost:${port}`;
const engines = (process.env.ENGINES ?? "chromium").split(",");
const software = process.platform === "linux";
const serve = fileURLToPath(new URL("../../packages/ui/test/serve.ts", import.meta.url));

export default defineConfig({
  testDir: "test",
  outputDir: "../../test-results/www",
  timeout: 15_000,
  workers: 2,
  reporter: "list",
  use: { baseURL, colorScheme: "light" },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], launchOptions: { args: ["--font-render-hinting=none", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost"] } } },
    { name: "firefox", use: devices["Desktop Firefox"] },
    { name: "webkit", use: { ...devices["Desktop Safari"], ...(software && { deviceScaleFactor: 1 }) } },
  ].filter(({ name }) => engines.includes(name)),
  webServer: { command: `node "${serve}" ${port} "${import.meta.dirname}/dist"`, url: baseURL, reuseExistingServer: false },
});
