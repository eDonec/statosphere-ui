import assert from "node:assert/strict";
import { test } from "node:test";
import { measure } from "./measure.ts";
import { page } from "./ours.ts";
import { add, type Size, sizeOf, smaller, writtenIn } from "./size.ts";

const report = await measure();
const text = ({ raw, gzip, brotli }: Size): string => `${raw} / ${gzip} / ${brotli}`;
const below = (ours: Size, theirs: Size, what: string): void => assert.ok(smaller(ours, theirs), `${what}: ours ${text(ours)}, shadcn's ${text(theirs)}`);

for (const { name, ours, theirs, merger } of report.rows)
  test(`${name} is smaller than shadcn's`, () => {
    below(ours.script, theirs.script, "script");
    below(add(ours.script, ours.style), add(theirs.script, theirs.style), "script and css");
    below(ours.page, theirs.page, "whole page");
    assert.deepEqual(merger, [], "the class merger is in a chunk of the page");
  });

test("all together are smaller than shadcn's", () => {
  below(report.all.ours.script, report.all.theirs.script, "script");
  below(add(report.all.ours.script, report.all.ours.style), add(report.all.theirs.script, report.all.theirs.style), "script and css");
});

test("React and the base stylesheets stand apart, and are recorded", () => {
  for (const size of [report.react, report.base.ours, report.base.theirs, report.everything.ours, report.everything.theirs]) assert.ok(size.gzip > 1000);
});

test("a site with the npm package gets the styles of the components it uses", () => {
  const { dialog, all, full } = report.package;
  assert.ok(smaller(dialog, all), `the dialog alone: ${text(dialog)}, every component: ${text(all)}`);
  assert.ok(dialog.gzip < full.gzip / 2, `the dialog alone: ${text(dialog)}, the whole package: ${text(full)}`);
});

test("data that the build captures for a script count as script", () => {
  const data = '<script type="application/json" data-d>[["2026-01-01"]]</script>';
  assert.equal(writtenIn(`<script src="/a.js"></script><script type="application/ld+json">{}</script>${data}<script>start()</script>`), '[["2026-01-01"]]\nstart()');
  const { document, chunks } = page("calendar");
  const captured = [...document.matchAll(/<script[^>]*type="application\/json"[^>]*>([\s\S]*?)<\/script>/g)].map(([, text]) => text!).join("");
  assert.ok(captured, "the Calendar has captured data");
  const files = [...chunks.values()].reduce((bytes, text) => bytes + sizeOf(text).raw, 0);
  const { ours } = report.rows.find(({ name }) => name === "calendar")!;
  assert.ok(ours.script.raw >= files + Buffer.byteLength(captured), `script ${ours.script.raw}, files ${files}, data ${Buffer.byteLength(captured)}`);
});

test("every component is measured", () => assert.deepEqual(report.missing, []));
