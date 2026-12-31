import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

const sizes = /^text-(?:xs|sm|base|lg|\[[\d.]+r?em\])$/;

const folder = new URL("../../src/styles/", import.meta.url);

for (const file of readdirSync(folder).filter((name) => name.endsWith(".css")))
  test(`${file} has no rule that the browser tries on every element`, () => {
    const css = readFileSync(new URL(file, folder), "utf8");
    const slow = css.match(/@apply [^;]*(?<=[\s:])\*{1,2}:[^;]*|:is\(\s*&\s*>?\s*\*\s*\)/g);
    assert.deepEqual(slow, null, "write [&_*]: for **: and [&>*]: for *:");
  });

for (const file of readdirSync(folder).filter((name) => name.startsWith("style-")))
  test(`${file} has no rule without a declaration, of which Tailwind warns`, () => {
    assert.deepEqual([...readFileSync(new URL(file, folder), "utf8").matchAll(/@utility (\S+) \{([\s\S]*?)\n\}/g)].filter(([, , block]) => !/;/.test(block!)).map(([, name]) => name), []);
  });

for (const file of readdirSync(folder).filter((name) => name.startsWith("style-")))
  test(`${file} has the line heights that a site of shadcn/ui has`, () => {
    const css = readFileSync(new URL(file, folder), "utf8");
    for (const [, name, block] of css.matchAll(/@utility (\S+) \{([\s\S]*?)\n\}/g)) {
      const look = [...block!.matchAll(/^ {6}@apply ([^;]+);/gm)].flatMap(([, params]) => params!.split(" "));
      const size = look.findIndex((part) => sizes.test(part));
      const height = look.findIndex((part) => part.startsWith("leading-"));
      assert.ok(size < 0 || height < 0 || size < height, `${name}: a text size takes the line height before it away`);
      if (/^cn-(?:toggle|button)-size-/.test(name!) && look[size]?.startsWith("text-[")) assert.ok(look.includes("[line-height:inherit]"), `${name}: a text size without a line height takes that of the page`);
    }
  });
