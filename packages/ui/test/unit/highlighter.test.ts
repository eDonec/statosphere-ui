import assert from "node:assert/strict";
import { test } from "node:test";
import { loadHighlighter } from "../../src/lib/highlighter.ts";

test("a slow machine highlights a line to its end", async (context) => {
  const highlighter = await loadHighlighter("ts");
  assert.ok(highlighter);
  let now = 0;
  const clock = context.mock.method(Date, "now", () => (now += 1000));
  const slow = highlighter.highlight("const a = `b`; // done").lines;
  clock.mock.restore();
  assert.deepEqual(slow, highlighter.highlight("const a = `b`; // done").lines);
  assert.equal(slow[0]?.at(-1)?.content, "// done");
});
