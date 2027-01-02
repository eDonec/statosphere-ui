import { propsOf } from "./base-ui.ts";
import type { Module } from "./source.ts";

export function needsOf(module: Module, propsIn = propsOf): Record<string, string> {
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
    const annotation = part.annotation && module.text.slice(part.annotation.start, part.annotation.end);
    const described = annotation || part.text;
    const picked = new Set<string>();
    for (const [, local, piece, chosen] of described.matchAll(/Pick<\s*(\w+)\.(\w+)\.Props,([^>]*)>/g)) {
      const known = propsIn(imported.get(local!) ?? "", piece!);
      for (const [, prop] of chosen!.matchAll(/"(\w+)"/g)) needs[`prop:${exported}.${prop}`] ??= known[prop!] ?? "";
      picked.add(`${local}.${piece}`);
    }
    for (const [, local, piece] of described.matchAll(/(\w+)\.(\w+)(?:\.Props)?\b/g)) {
      if (picked.has(`${local}.${piece}`) || !imported.has(local!) || (annotation && !annotation.includes(`${local}.${piece}`))) continue;
      for (const [prop, type] of Object.entries(propsIn(imported.get(local!)!, piece!))) if (!["className", "style", "children"].includes(prop)) needs[`prop:${exported}.${prop}`] ??= type;
    }
  }
  return needs;
}
