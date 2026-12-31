import { readFileSync } from "node:fs";
import postcss, { type AtRule, type Container, type Document } from "postcss";
import { describe, expect, it } from "vitest";
import { readTailwindCss } from "../scripts/tailwind.ts";

const STYLES = new URL("../../ui/src/styles/", import.meta.url);
const WRITTEN_BY_INIT = [
  "@theme inline",
  "@custom-variant dark (&:is(.dark *))",
  ":root",
  ".dark",
  "@layer base | *",
  "@layer base | body",
  "@layer base | .cn-font-heading",
];

const flatten = (file: string): string =>
  readFileSync(new URL(file, STYLES), "utf8").replaceAll(/^@import "\.\/([^"]+)";$/gm, (_, name: string) =>
    flatten(name),
  );

const pathOf = (node: Container | Document | undefined): string[] =>
  !node || node.type === "root" || node.type === "document"
    ? []
    : [
        ...pathOf(node.parent),
        node.type === "atrule"
          ? `@${(node as AtRule).name} ${(node as AtRule).params}`.trim()
          : (node as postcss.Rule).selector,
      ];

const inline = (text: string) => text.replaceAll(/\s+/g, " ").trim();

function declarationsOf(css: string) {
  const found: string[] = [];
  postcss.parse(css).walkDecls(({ prop, value, important, parent }) => {
    const rule = inline(pathOf(parent as Container).join(" | "));
    found.push(`${rule} { ${prop}: ${inline(value)}${important ? " !important" : ""} }`);
  });
  return found;
}

const isWrittenByInit = (declaration: string) =>
  WRITTEN_BY_INIT.some((rule) => declaration.startsWith(`${rule} { `));

const variantsOf = (css: string) =>
  [...css.matchAll(/^@custom-variant .*$/gm)]
    .map(([variant]) => variant.replace(/[;{]\s*$/, "").trim())
    .filter((variant) => !WRITTEN_BY_INIT.includes(variant));

describe("tailwind.css", () => {
  const given = readTailwindCss();
  const whole = flatten("ui.css");

  it("has every rule of ui.css that init does not write into the site", () => {
    const has = new Set(declarationsOf(given));
    expect(declarationsOf(whole).filter((rule) => !has.has(rule) && !isWrittenByInit(rule))).toEqual([]);
    expect(variantsOf(given)).toEqual(variantsOf(whole));
  });

  it("has nothing that ui.css does not have", () => {
    const has = new Set(declarationsOf(whole));
    expect(declarationsOf(given).filter((rule) => !has.has(rule))).toEqual([]);
  });

  it("needs nothing from the theme of the site", () => {
    expect(given).not.toMatch(/@import|@apply|@reference/);
    expect(given).not.toMatch(/var\(--(?:color|radius|font)-/);
  });

  it("defines every position that it falls back to", () => {
    const tries = new Set([...given.matchAll(/@position-try (--[\w-]+)/g)].map(([, name]) => name));
    const named = [...given.matchAll(/position-try-fallbacks:([^;]+);/g)].flatMap(([, list]) =>
      list.replaceAll(/var\(--[\w-]+,\s*/g, "").match(/--[\w-]+/g) ?? [],
    );
    expect(named.length).toBeGreaterThan(50);
    expect(named.filter((name) => !tries.has(name))).toEqual([]);
  });
});
