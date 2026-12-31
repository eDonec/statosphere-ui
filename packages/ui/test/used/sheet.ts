import { fileURLToPath } from "node:url";
import tailwind from "@tailwindcss/postcss";
import postcss, { type AtRule, type ChildNode, type Container, type Declaration, type Rule } from "postcss";

const styles = fileURLToPath(new URL("../../src/styles/", import.meta.url)).replaceAll("\\", "/");

export type Sheet = { rules: Map<string, string>; order: Map<string, number>; classes: Map<string, string[]>; names: Map<string, string> };

const unescape = (name: string) => name.replace(/\\([0-9a-f]{1,6} ?|.)/gi, (_, one: string) => (/^[0-9a-f]/i.test(one) ? String.fromCodePoint(Number.parseInt(one, 16)) : one));
const bare = (selector: string): string => {
  const less = selector.replace(/(?<!\\):[\w-]+\((?:\\.|[^()\\])*\)/g, "");
  return less === selector ? less : bare(less);
};
const classesIn = (selector: string) => [...selector.matchAll(/\.((?:\\[0-9a-f]{1,6} ?|\\.|[\w-]|[^\x00-\x7f])+)/gi)].map(([, name]) => unescape(name!));
const ownerOf = (selector: string) => (selector.startsWith("@") ? undefined : selector.startsWith(".") ? classesIn(selector)[0] : [classesIn(bare(selector)), classesIn(selector)].find((names) => names.length > 0)?.reduce((a, b) => (b.length > a.length ? b : a)));

export function read(css: string): Sheet {
  const sheet: Sheet = { rules: new Map(), order: new Map(), classes: new Map(), names: new Map() };
  const visit = (box: Container, path: string): void => {
    box.each((node: ChildNode) => {
      if (node.type === "decl") return;
      if (node.type === "atrule" && /^(?:keyframes|property)$/.test((node as AtRule).name)) {
        sheet.names.set(`@${(node as AtRule).name} ${(node as AtRule).params}`, String(node));
        return;
      }
      if (node.type !== "rule" && node.type !== "atrule") return;
      const at = `${path} | ${node.type === "rule" ? (node as Rule).selector : `@${(node as AtRule).name} ${(node as AtRule).params}`}`;
      if (node.type === "atrule" && !(node as AtRule).nodes) return;
      const own = (node as Container).nodes!.filter((one): one is Declaration => one.type === "decl");
      if (own.length) {
        const text = own.map(String).join("; ");
        const found = at.split(" | ").map(ownerOf).find(Boolean);
        if (!found) for (const one of own) sheet.names.set(`${at} ${one.prop}`, one.value);
        else {
          const key = sheet.rules.has(at) ? `${at} (again)` : at;
          sheet.rules.set(key, text);
          sheet.order.set(key, sheet.order.size);
          sheet.classes.set(found, [...(sheet.classes.get(found) ?? []), key]);
        }
      }
      visit(node as Container, at);
    });
  };
  visit(postcss.parse(css), "");
  return sheet;
}

export async function compile(style: string, sources: Iterable<string>): Promise<Sheet> {
  const lines = [...sources].map((path) => `@source "${path.replaceAll("\\", "/")}";`).join("\n");
  const css = `@import "tailwindcss" source(none);\n@import "${styles}base.css";\n@import "${styles}style-${style}.css";\n${lines}`;
  return read((await postcss([tailwind({ base: styles, optimize: false })]).process(css, { from: `${styles}proof.css` })).css);
}

const used = (texts: Iterable<string>) => {
  const found = new Set<string>();
  for (const text of texts) {
    for (const [, name] of text.matchAll(/var\((--[\w-]+)/g)) found.add(name!);
    for (const [, value] of text.matchAll(/animation(?:-name)?: ([^;]+)/g)) for (const word of value!.split(/[\s,]+/)) found.add(`@keyframes ${word}`);
  }
  return found;
};

export function missing(whole: Sheet, small: Sheet, tokens: Iterable<string>, texts: string[] = []): string[] {
  const wrong: string[] = [];
  const keys: string[] = [];
  for (const token of new Set(tokens)) {
    for (const key of whole.classes.get(token) ?? []) {
      if (small.rules.get(key) === whole.rules.get(key)) keys.push(key);
      else wrong.push(`${token}: ${small.rules.has(key) ? "another rule" : "no rule"} for${key}`);
    }
  }
  keys.sort((a, b) => whole.order.get(a)! - whole.order.get(b)!);
  keys.forEach((key, at) => {
    if (at && small.order.get(key)! < small.order.get(keys[at - 1]!)!) wrong.push(`order of${key}`);
  });
  const needs = used([...keys.map((key) => whole.rules.get(key)!), ...texts]);
  for (let before = -1; before !== needs.size; ) {
    before = needs.size;
    for (const [name, value] of whole.names) if (needs.has(name) || needs.has(name.split(" ").at(-1)!)) for (const next of used([value])) needs.add(next);
  }
  const isSet = new Set([...small.rules.values()].flatMap((text) => [...text.matchAll(/(?:^|; )(--tw-[\w-]+):/g)].map(([, name]) => name!)));
  const hasNoValue = (name: string) => !isSet.has(name) && !whole.names.get(`@property ${name}`)?.includes("initial-value");
  for (const [name, value] of whole.names) if ((needs.has(name) || needs.has(name.split(" ").at(-1)!)) && small.names.get(name) !== value && !hasNoValue(name.split(" ").at(-1)!)) wrong.push(`${name}: ${small.names.get(name) ?? "is missing"}`);
  return wrong;
}

const words = (text: string) => text.split(/\s+/).filter(Boolean);
export const classesOfPage = (html: string) => [...html.matchAll(/\sclass="([^"]*)"/g)].flatMap(([, list]) => words(list!));
export const classesOfScript = (code: string) =>
  [...code.matchAll(/"((?:\\.|[^"\\\n])*)"|'((?:\\.|[^'\\\n])*)'|`((?:\\.|[^`\\])*)`/g)].map((found) => words((found[1] ?? found[2] ?? found[3])!.replace(/\\(.)/g, "$1"))).filter((list) => list.some((word) => /[a-z\]]-[a-z[(\d]/.test(word))).flat();
