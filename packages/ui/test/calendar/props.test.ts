import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";

test("should type-check", () => {
  const { stdout, stderr, status } = spawnSync("npx", ["stato", "check", "--config", "packages/ui/test/site/stato.config.ts"], { cwd: new URL("../../../../", import.meta.url), shell: true, encoding: "utf8" });
  assert.doesNotMatch(`${stdout}${stderr}`, /calendar/);
  assert.equal(status, 0, `${stdout}${stderr}`);
});
