import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path: string): string => readFileSync(new URL(`../../../../${path}`, import.meta.url), "utf8");

test("the image of the browser jobs has the version of Playwright that is installed", () => {
  const { packages } = JSON.parse(read("package-lock.json")) as { packages: Record<string, { version: string }> };
  const images = [...read(".github/workflows/ci.yml").matchAll(/mcr\.microsoft\.com\/playwright:v([\d.]+)-/g)].map(([, version]) => version);
  assert.ok(images.length > 0);
  assert.deepEqual(new Set(images), new Set([packages["node_modules/@playwright/test"]?.version]));
});
