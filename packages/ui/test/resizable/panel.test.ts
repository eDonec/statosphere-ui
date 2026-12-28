import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const cli = join(fileURLToPath(import.meta.resolve("statosphere")), "../cli/main.js");

describe("Panel", () => {
  test("should throw if rendered outside of a Group", () => {
    const { status, stdout, stderr } = spawnSync(process.execPath, [cli, "build", "--config", join(import.meta.dirname, "outside/stato.config.ts")], { encoding: "utf8" });
    assert.equal(status, 1);
    assert.match(stdout + stderr, /Group Context not found; did you render a Panel or Separator outside of a Group\?/);
  });
});
