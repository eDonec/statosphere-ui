import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { after, before, test } from "node:test";
import { pathToFileURL } from "node:url";
import ParityReporter from "../reporters/playwright.ts";
import { root } from "./ledger.ts";
import { createVerifier } from "./results.ts";

const scratch = join(root, "test-results");
mkdirSync(scratch, { recursive: true });
const folder = mkdtempSync(join(scratch, "parity-self-"));
const suite = join(folder, "own.test.mjs");
const file = relative(root, suite).replaceAll("\\", "/");

before(() => {
  process.env.PARITY_RESULTS = join(folder, "results");
  writeFileSync(
    suite,
    `import assert from "node:assert";
import { describe, it } from "node:test";
describe("dialog", () => {
  describe("keys", () => { it("closes on Escape", () => {}); });
  it("fails", () => assert.fail("no"));
  it("waits", { skip: true }, () => {});
  if (process.env.NEVER) it("hides", () => {});
});
`,
  );
  const reporter = pathToFileURL(join(import.meta.dirname, "../reporters/node.ts")).href;
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  try {
    execFileSync(process.execPath, ["--test", "--test-reporter", reporter, "--test-reporter-destination", "stdout", suite], { env });
  } catch {}
});

after(() => rmSync(folder, { recursive: true, force: true }));

test("accepts only a test that exists, ran and passed", () => {
  const verify = createVerifier();
  assert.equal(verify(`${file} > dialog > keys > closes on Escape`), undefined);
  assert.match(String(verify(`${file} > dialog > fails`)), /failed$/);
  assert.match(String(verify(`${file} > dialog > waits`)), /was skipped$/);
  assert.match(String(verify(`${file} > dialog > hides`)), /did not run$/);
  assert.match(String(verify(`${file} > dialog > opens`)), /has no test "dialog > opens"$/);
  assert.match(String(verify("packages/none.test.ts > a")), /does not exist$/);
  assert.match(String(verify(file)), /is not written as/);
});

test("reads the results of Playwright, where every project must pass", () => {
  const reporter = new ParityReporter();
  const run = (project: string, title: string, outcome: "expected" | "flaky" | "skipped", expectedStatus = "passed") => ({
    titlePath: () => ["", project, "own.test.mjs", "menu", title],
    outcome: () => outcome,
    expectedStatus,
    location: { file: suite },
  });
  reporter.onBegin({}, {
    allTests: () => [
      run("chromium", "opens", "expected"),
      run("firefox", "opens", "expected"),
      run("chromium", "closes", "expected"),
      run("firefox", "closes", "flaky"),
      run("chromium", "expected to fail", "expected", "failed"),
    ],
  });
  reporter.onEnd();

  const verify = createVerifier();
  assert.equal(verify(`${file} > menu > opens`), undefined);
  assert.match(String(verify(`${file} > menu > closes`)), /failed$/);
  assert.match(String(verify(`${file} > menu > expected to fail`)), /failed$/);

  appendFileSync(suite, "\n");
  assert.match(String(createVerifier()(`${file} > menu > opens`)), /changed after its last run$/);
});
