import { readFile } from "node:fs/promises";
import { dirname } from "node:path";
import tailwind from "@tailwindcss/postcss";
import type { Plugin } from "esbuild";
import postcss, { type AtRule, type ChildNode, type Container, type Root, type Rule } from "postcss";

type Kept = Map<string, string[] | undefined>;

const scope = /[.:]cn-([\w-]+):where\(\.style-(\w+) \*\)/;
const command = /^@styles\s+([^;]+);/;
const styled = /^components(\.base(\.lowest)?)?$/;

const read = (list: string): Kept => new Map([...list.matchAll(/(\w+)(?:\(([^)]*)\))?/g)].map(([, style, names]) => [style!, names?.trim().split(/\s+/)]));

const holds = (kept: Kept, selector: string): boolean => {
  const [, name = "", style] = scope.exec(selector) ?? [];
  if (!style || !kept.has(style)) return false;
  const names = kept.get(style);
  return !names || names.some((family) => name === family || name.startsWith(`${family}-`));
};

const isStyled = (rule: Rule): boolean => {
  const layers: string[] = [];
  for (let box = rule.parent; box && box.type !== "root"; box = box.parent) if (box.type === "atrule" && (box as AtRule).name === "layer") layers.unshift((box as AtRule).params);
  return /^utilities\.components(\.base(\.lowest)?)?$/.test(layers.join("."));
};

const drop = (node: ChildNode): void => {
  const box = node.parent;
  node.remove();
  if (box?.type === "atrule" && !(box as Container).nodes?.length) drop(box as ChildNode);
};

export function pick(root: Root, list: string): Root {
  if (list === "none") {
    root.walkRules((rule) => {
      if (isStyled(rule)) drop(rule);
    });
    return root;
  }
  const kept = read(list);
  root.each((node) => {
    if (node.type !== "atrule" || node.name !== "layer" || node.params !== "utilities") node.remove();
  });
  root.walkRules((rule) => {
    const selectors = isStyled(rule) ? rule.selectors.filter((selector) => holds(kept, selector)) : [];
    if (!selectors.length) drop(rule);
    else if (selectors.length < rule.selectors.length) rule.selectors = selectors;
  });
  return root;
}

export function sheets(whole: string): Plugin {
  return {
    name: "tailwind",
    setup(build) {
      const base = build.initialOptions.absWorkingDir ?? process.cwd();
      const processor = postcss([tailwind({ base, optimize: { minify: false } })]);
      const compile = async (path: string): Promise<Root> => (await processor.process(await readFile(path, "utf8"), { from: path })).root as Root;
      let all: Promise<Root> | undefined;
      build.onStart(() => {
        all = undefined;
      });
      build.onLoad({ filter: /\.css$/ }, async ({ path }) => {
        const source = await readFile(path, "utf8");
        const list = command.exec(source)?.[1];
        if (list) {
          all ??= compile(whole);
          return { contents: pick((await all).clone(), list).toString(), loader: "css", resolveDir: dirname(whole) };
        }
        if (!/@import\s+["']tailwindcss|@reference|@apply/.test(source)) return undefined;
        return { contents: (await compile(path)).toString(), loader: "css", resolveDir: dirname(path) };
      });
    },
  };
}
