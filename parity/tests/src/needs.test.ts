import assert from "node:assert/strict";
import { test } from "node:test";
import { needsOf } from "../../needs.ts";
import { parse } from "../../source.ts";

const known: Record<string, Record<string, string>> = { Root: { checked: "boolean", className: "string" }, Thumb: { render: "ReactElement", keepMounted: "boolean" } };

test("a part needs the props of the type that it is written with, and of Pick only the chosen ones", () => {
  assert.deepEqual(needsOf(parse("parity/tests/src/fixtures/part.tsx"), (page, part) => (page === "switch" ? known[part]! : {})), {
    file: "",
    "export:Switch": "",
    "export:Thumb": "",
    "slot:Switch=switch": "",
    "prop:Switch.size": '"default"',
    "prop:Switch.checked": "boolean",
    "slot:Thumb=switch-thumb": "",
    "prop:Thumb.render": "ReactElement",
  });
});
