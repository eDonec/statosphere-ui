import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { defineConfig, devices } from "@playwright/test";

const port = process.env.PORT ?? `${40_000 + (createHash("sha256").update(import.meta.dirname).digest().readUInt16BE() % 9_000)}`;
const baseURL = `http://localhost:${port}`;
const serve = fileURLToPath(new URL("../../packages/ui/test/serve.ts", import.meta.url));

export default defineConfig({
  testDir: "test",
  outputDir: "../../test-results/www",
  timeout: 15_000,
  workers: 2,
  reporter: "list",
  use: { ...devices["Desktop Chrome"], baseURL, colorScheme: "light", launchOptions: { args: ["--font-render-hinting=none", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost"] } },
  webServer: { command: `node "${serve}" ${port} "${import.meta.dirname}/dist"`, url: baseURL, reuseExistingServer: false },
});
