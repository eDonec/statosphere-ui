import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { it } from "node:test";

it("ToggleGroup > should warn if Toggle value is not set and ToggleGroup value is defined", () => {
  const { stdout, stderr, status } = spawnSync("npx", ["stato", "build", "--config", `${import.meta.dirname}/warnings/stato.config.ts`], { shell: true, encoding: "utf8" });
  const output = stdout + stderr;
  assert.equal(status, 0, output);
  assert.equal(output.split("ToggleGroupItem needs a value when its ToggleGroup has one.").length - 1, 3, output);
});
