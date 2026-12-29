import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { FONT_DEFINITIONS } from "@statosphere/ui/themes/font-definitions";
import { codeOf } from "../code";
import { contents, DEFAULTS, flows, fonts, leadings, measures, readParams, searchOf, shuffled, sizes, widthOf } from "../params";

describe("the address", () => {
  test("holds nothing for the defaults", () => {
    assert.equal(searchOf(DEFAULTS), "");
    assert.deepEqual(readParams(""), DEFAULTS);
  });

  test("is read back as it was written", () => {
    const params = { body: "lora", heading: "raleway", mono: "jetbrains-mono", scale: "18", measure: "60", flow: "2em", leading: "1.6", item: "notes" };
    assert.deepEqual(readParams(searchOf(params)), params);
  });

  test("falls back to the default for a value that is none", () => {
    assert.deepEqual(readParams("?body=comic-sans&scale=99&item=elements&heading="), DEFAULTS);
    assert.equal(readParams("?body=playfair-display").body, "geist");
  });
});

describe("shuffled", () => {
  test("keeps the content and what is locked, and picks known values", () => {
    const params = { ...DEFAULTS, body: "lora", scale: "18", item: "chat" };
    for (let round = 0; round < 50; round++) {
      const next = shuffled(params, ["body", "scale"]);
      assert.equal(next.body, "lora");
      assert.equal(next.scale, "18");
      assert.equal(next.item, "chat");
      assert.match(next.mono, /mono$/);
      assert.doesNotMatch(next.heading, /mono$/);
      assert.deepEqual(readParams(searchOf(next)), next);
    }
  });

  test("tells a mono font by its name", () => {
    for (const { name, type } of FONT_DEFINITIONS) assert.equal(name.endsWith("mono"), type === "mono", name);
  });
});

describe("the code", () => {
  test("names the values that were picked", () => {
    const { preset, usage, install, imports } = codeOf({ ...DEFAULTS, body: "lora", heading: "inherit", scale: "16", measure: "70", item: "article" });
    assert.match(preset, /\.typeset-article \{\n {2}--typeset-font-body: var\(--font-lora\);\n {2}--typeset-font-heading: var\(--font-lora\);\n {2}--typeset-font-mono: var\(--font-geist-mono\);\n {2}--typeset-size: 16px;/);
    assert.match(usage, /class="typeset typeset-article max-w-\[33em\]"/);
    assert.equal(install, "npm install @fontsource-variable/lora @fontsource-variable/geist-mono");
    assert.match(imports, /--font-lora: 'Lora Variable', serif;/);
  });

  test("the prompt holds each part, and names no other framework", () => {
    const { prompt, install, imports, usage } = codeOf(DEFAULTS);
    for (const part of [install, imports, usage]) assert.ok(prompt.includes(part));
    assert.doesNotMatch(prompt, /react|next\.js|className|dangerously/i);
  });

  test("every choice has its font, and every measure its width", () => {
    for (const font of fonts) assert.ok(codeOf({ ...DEFAULTS, body: font }).imports.includes(`--font-${font}: `), font);
    for (const { value, width } of measures) assert.equal(widthOf(value), width);
    for (const options of [sizes, leadings, flows, measures, contents]) assert.equal(new Set(options.map(({ value }) => value)).size, options.length);
  });
});
