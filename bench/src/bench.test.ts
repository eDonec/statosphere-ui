import assert from "node:assert/strict";
import { test } from "node:test";
import { measure } from "./measure.ts";
import { add, type Size, smaller } from "./size.ts";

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

test("every component is measured", () => assert.deepEqual(report.missing, []));
