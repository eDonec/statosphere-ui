import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { propsOf } from "./base-ui.ts";
import { exists, list, type Module, parse, read, root, walk } from "./source.ts";

const app = ".reference/ui/apps/v4";
const bare = (path: string): string => path.replace(/^.*\//, "").replace(/\.\w+$/, "");
const names = (path: string, end = ".tsx"): string[] => list(path).filter((name) => name.endsWith(end) && !name.startsWith("_")).map((name) => name.slice(0, -end.length));

export interface Item {
  id: string;
  kind: string;
  from: string;
  needs: Record<string, string>;
}

const items: Item[] = [];
const add = (kind: string, name: string, from: string, needs: Record<string, string>): void => void items.push({ id: `${kind}/${name}`, kind, from: from.replace(".reference/ui/", ""), needs });

function component(name: string, module: Module): void {
  const needs: Record<string, string> = { file: "" };
  const imported = new Map(
    [...module.text.matchAll(/import \{([^}]*)\} from "@base-ui\/react(?:\/([\w-]+))?"/g)].flatMap(([, list, page]) =>
      list!.split(",").map((item) => {
        const [original, local] = item.trim().split(" as ");
        return [local ?? original!, page ?? original!.toLowerCase()] as const;
      }),
    ),
  );
  for (const exported of module.exports) needs[`export:${exported}`] = "";
  for (const [title, groups] of Object.entries(module.variants))
    for (const [group, values] of Object.entries(groups)) for (const value of values) needs[`variant:${title}.${group}=${value}`] = "";
  for (const exported of module.exports) {
    const part = module.parts[exported];
    if (!part) continue;
    for (const slot of part.slots) needs[`slot:${exported}=${slot}`] = "";
    for (const look of part.classes) needs[`class:${exported}=${look}`] = "";
    for (const [prop, value] of Object.entries(part.props)) if (prop !== "className" && prop !== "children") needs[`prop:${exported}.${prop}`] = value;
    const described = part.annotation || part.text;
    const picked = new Set<string>();
    for (const [, local, piece, chosen] of described.matchAll(/Pick<\s*(\w+)\.(\w+)\.Props,([^>]*)>/g)) {
      const known = propsOf(imported.get(local!) ?? "", piece!);
      for (const [, prop] of chosen!.matchAll(/"(\w+)"/g)) needs[`prop:${exported}.${prop}`] ??= known[prop!] ?? "";
      picked.add(`${local}.${piece}`);
    }
    for (const [, local, piece] of described.matchAll(/(\w+)\.(\w+)(?:\.Props)?\b/g)) {
      if (picked.has(`${local}.${piece}`) || !imported.has(local!) || (part.annotation && !part.annotation.includes(`${local}.${piece}`))) continue;
      for (const [prop, type] of Object.entries(propsOf(imported.get(local!)!, piece!))) if (!["className", "style", "children"].includes(prop)) needs[`prop:${exported}.${prop}`] ??= type;
    }
  }
  add("ui", name, `${app}/registry/bases/base/ui/${name}.tsx`, needs);
}

for (const name of names(`${app}/registry/bases/base/ui`)) component(name, parse(`${app}/registry/bases/base/ui/${name}.tsx`));
for (const name of names(`${app}/registry/bases/base/hooks`, ".ts")) add("hook", name, `${app}/registry/bases/base/hooks/${name}.ts`, { file: "" });
for (const path of list(`${app}/registry/bases/base/lib`).filter((file) => !file.startsWith("_"))) add("lib", bare(path), `${app}/registry/bases/base/lib/${path}`, { file: "" });
for (const name of names(`${app}/examples/base`)) add("example", name, `${app}/examples/base/${name}.tsx`, { file: "" });
for (const name of names(`${app}/registry/bases/base/examples`)) add("preview", name, `${app}/registry/bases/base/examples/${name}.tsx`, { file: "" });
for (const name of names(`${app}/registry/new-york-v4/charts`)) add("chart", name, `${app}/registry/new-york-v4/charts/${name}.tsx`, { file: "" });
for (const name of list(`${app}/registry/bases/base/blocks`).filter((entry) => !entry.startsWith("_"))) {
  const files = walk(`${app}/registry/bases/base/blocks/${name}`).map((path) => path.slice(`${app}/registry/bases/base/blocks/${name}/`.length));
  add("block", name, `${app}/registry/bases/base/blocks/${name}`, Object.fromEntries(files.filter((file) => file.endsWith(".tsx")).map((file) => [`file:${file}`, ""])));
}

for (const path of walk(`${app}/content/docs`).filter((file) => file.endsWith(".mdx") && !/\/_/.test(file))) {
  const route = path
    .slice(`${app}/content/docs`.length)
    .replace(/\/\([^)]*\)/g, "")
    .replace(/(\/index)?\.mdx$/, "")
    .replace(/^\/components\/base\//, "/components/");
  if (/\/(radix|aria|ui-sdk)\//.test(route)) continue;
  const text = read(path);
  const headings = [...text.replace(/```[\s\S]*?```/g, "").matchAll(/^#{2,4} (.+)$/gm)].map((match) => match[1]!.trim());
  const previews = [...text.matchAll(/<ComponentPreview[^>]*?name="([\w-]+)"/g)].map((match) => match[1]!);
  add("docs", route.slice(1) || "index", path, {
    route: `/docs${route}/`,
    ...Object.fromEntries(headings.map((heading) => [`heading:${heading}`, ""])),
    ...Object.fromEntries(previews.map((preview) => [`preview:${preview}`, ""])),
  });
}

for (const path of walk(`${app}/app`).filter((file) => /\/(page\.tsx|route\.tsx?)$/.test(file))) {
  const route = path
    .slice(`${app}/app`.length)
    .replace(/\/\([^)]*\)/g, "")
    .replace(/\/(page\.tsx|route\.tsx?)$/, "");
  add("route", route.slice(1) || "home", path, { route: `${route}${path.endsWith("page.tsx") ? "/" : ""}` });
}
for (const path of ["robots.txt", "sitemap.xml"]) add("route", path, `${app}/app/${path.replace(/\.\w+$/, ".ts")}`, { route: `/${path}` });

for (const file of list(`${app}/registry/styles`).filter((name) => /^style-/.test(name))) {
  const looks = new Set([...read(`${app}/registry/styles/${file}`).replace(/\/\*.*?\*\//gs, "").matchAll(/^\s*\.(cn-[\w-]+)[^{]*\{\s*@apply/gm)].map((match) => match[1]!));
  add("style", file.slice(6, -4), `${app}/registry/styles/${file}`, Object.fromEntries([...looks].map((look) => [`class:${look}`, ""])));
}
const quoted = (path: string): string[] => [...read(path).matchAll(/^ {4}name: "([\w-]+)"/gm)].map((match) => match[1]!);
for (const name of quoted(`${app}/registry/themes.ts`)) add("theme", name, `${app}/registry/themes.ts`, { name: "" });
for (const name of quoted(`${app}/lib/font-definitions.ts`)) add("font", name, `${app}/lib/font-definitions.ts`, { name: "" });
for (const library of list(`${app}/registry/icons`).filter((name) => /^__/.test(name))) {
  const icons = [...read(`${app}/registry/icons/${library}`).matchAll(/export \{ (\w+)/g)].map((match) => match[1]!);
  add("icons", library.replace(/^__|__\.ts$/g, ""), `${app}/registry/icons/${library}`, Object.fromEntries(icons.map((icon) => [`icon:${icon}`, ""])));
}
for (const path of walk(".reference/ui/packages/shadcn/src/commands").filter((file) => !/test/.test(file))) {
  const text = read(path);
  const options = [...text.matchAll(/\.option\(\s*"([^"]+)"/g)].flatMap((match) => [...match[1]!.matchAll(/--([\w-]+)/g)].map((option) => option[1]!));
  const inner = [...text.matchAll(/\.(?:name|command)\(\s*"([\w:-]+)/g)].map((match) => match[1]!);
  const folder = path.includes("/registry/") ? "registry " : "";
  add("command", `${folder}${bare(path)}`, path, Object.fromEntries([...inner.map((name) => [`command:${name}`, ""]), ...options.map((option) => [`option:${option}`, ""])]));
}
for (const skill of list(".reference/ui/skills")) add("skill", skill, `.reference/ui/skills/${skill}`, Object.fromEntries(walk(`.reference/ui/skills/${skill}`).map((path) => [`file:${path.slice(`.reference/ui/skills/${skill}/`.length)}`, ""])));
for (const template of list(".reference/ui/templates")) add("template", template, `.reference/ui/templates/${template}`, { template: "" });

if (!exists(".reference/ui")) throw new Error("Check the reference out first: docs/reference.json");
items.sort((a, b) => (a.id < b.id ? -1 : 1));
writeFileSync(join(root, "parity/ledger.json"), `[\n${items.map((item) => JSON.stringify(item)).join(",\n")}\n]\n`);
const counts = new Map<string, number>();
for (const { kind } of items) counts.set(kind, (counts.get(kind) ?? 0) + 1);
console.log([...counts].map(([kind, count]) => `${kind} ${count}`).join(", "), `; ${items.reduce((sum, item) => sum + Object.keys(item.needs).length, 0)} facts`);
