import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { parse } from "yaml";

const skills = new URL("../../../../skills/", import.meta.url);

for (const name of readdirSync(skills))
  test(`an assistant can load the skill ${name}`, () => {
    const [, head] = /^---\n([\s\S]*?)\n---\n/.exec(readFileSync(new URL(`${name}/SKILL.md`, skills), "utf8"))!;
    const { name: called, description } = parse(head!) as Record<string, unknown>;
    assert.equal(called, name);
    assert.equal(typeof description, "string");
    assert.ok((description as string).length > 0 && (description as string).length <= 1024);
  });
