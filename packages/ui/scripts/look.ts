import postcss, { type AtRule, type Rule } from "postcss";
import { directed, split } from "./utilities.ts";

const drawn = new Map([
  ["cn-switch-thumb", "switch"],
  ["cn-checkbox-indicator", "checkbox"],
  ["cn-radio-group-indicator-icon", "radio-group-item"],
]);
const beneath = new Map([
  ["cn-accordion-trigger", "border-transparent"],
  ["cn-badge", "focus-visible:ring-ring/50"],
]);
const stoodOn = /^cn-(?:(?:button|toggle)(?:-(?:variant|size)-.+)?|input|input-group-button|textarea|label|separator|skeleton|badge|dropdown-menu-.+)$/;
const lowest = /^cn-(?:button(?:-(?:variant|size)-.+)?|toggle(?:-variant-.+)?)$/;
const layerOf = (name: string): string => (lowest.test(name) ? "components.base.lowest" : stoodOn.test(name) ? "components.base" : "components");
const fitted = (name: string, params: string): string => {
  if (name === "cn-drawer-swipe-handle") params = params.replaceAll(/group-data-(\[[^\]]*\])\/drawer-popup:/g, (_, state: string) => `[[data-${state.slice(1)}>&]:`);
  const group = drawn.get(name);
  return params
    .split(/\s+/)
    .map((utility) => {
      if (!group) return name === "cn-slider-thumb" ? utility.replace("focus-visible:", "has-focus-visible:") : utility;
      const [variants, look] = split(utility);
      const own = variants.replaceAll(/group-(data-\[[^\]]*\])\/([\w-]+):/g, (all, state: string, of: string) => (of === group ? `${state}:` : all));
      return `${own.replace("[&>svg]:", "")}before:${look}`;
    })
    .join(" ");
};

const narrowed = (params: string): string => params.replaceAll(/(?<=(?:^|\s)\S*has-\S*:)\*:data-(\[[^\]]*\]):/g, (_, state: string) => `[&>[data-${state.slice(1)}]:`);
const starred = (params: string): string => params.replaceAll(/(?<=(?:^|\s|:))(\*\*?):/g, (_, star: string) => (star === "*" ? "[&>*]:" : "[&_*]:"));
const joined = (params: string): string =>
  params
    .replaceAll(/\[&([>_])\*\]:data-(?:\[([^\]]+)\]|([\w-]+)):/g, (_, by: string, state?: string, name?: string) => `[&${by}*[data-${state ?? name}]]:`)
    .replaceAll(/\[&([>_])\*\]:\[((?:[a-z]\w*|\[[^\]]+\])(?::[\w-]+(?:\([^()]*\))?)?)\]:/g, (_, by: string, what: string) => `[&${by}:is(${what})]:`);

const counted = (params: string): string =>
  params
    .replaceAll(/\[&([>_]\w+):(first|last)-child\]:/g, "[&$1]:$2:")
    .replaceAll(/\[&([>_]):is\((\w+):(first|last)-child\)\]:/g, "[&$1:is($2)]:$3:")
    .replaceAll(/\[&([>_]\w+):not\(:(first|last)-child\)\]:/g, "[&$1]:not-$2:")
    .replaceAll(/(?<=has-\[>\w+):(first|last)-child\]:/g, (_, end: string) => `:nth-${end === "last" ? "last-" : ""}child(1_of_:where(:not(template,script)))]:`)
    .replaceAll("[[data-variant=legend]+&]:", "[:is([data-variant=legend],[data-variant=legend]+template)+&]:");

const heights = (name: string, params: string): string => {
  const parts = params.split(/\s+/);
  const size = parts.findLastIndex((part) => /^text-(?:xs|sm|base|lg|\[[\d.]+r?em\])$/.test(part));
  return parts.flatMap((part, at) => (at < size && part.startsWith("leading-") ? [] : at === size && name.includes("-size-") && part.startsWith("text-[") ? [part, "[line-height:inherit]"] : [part])).join(" ");
};

const slotted = (params: string): string => params.replaceAll("[cmdk-group-heading]", "[data-slot=command-group-heading]");

const logical = (params: string): string => params.split(/\s+/).flatMap(directed).join(" ");

export function utilities(css: string, style: string, whose: "ours" | "shadcn"): string {
  const parts = new Map<string, string[]>();
  postcss.parse(css).walkRules((rule: Rule) => {
    if (rule.selector === `.${style}`) return;
    const [, name, rest = ""] = /^\.(cn-[\w-]+)(.*)$/.exec(rule.selector) ?? [];
    if (!name) throw new Error(`${style}: ${rule.selector}`);
    const lines = rule.nodes
      .filter((node): node is AtRule => node.type === "atrule")
      .map(({ params }) => `@apply ${logical(whose === "ours" ? slotted(heights(name, counted(joined(starred(narrowed(fitted(name, params))))))) : params)};`);
    const start = whose === "ours" && !rest && !parts.has(name) && beneath.get(name);
    if (start) lines.unshift(`@apply ${start};`);
    const block = rest ? [`&${rest} {`, ...lines.map((line) => `  ${line}`), "}"] : lines;
    parts.set(name, [...(parts.get(name) ?? []), ...block]);
    if (whose === "ours" && name === "cn-sheet-overlay") parts.set("cn-sheet-backdrop", ["&::backdrop {", ...lines.map((line) => `  ${line}`), "}"]);
  });
  return [...parts]
    .filter(([, lines]) => lines.length > 0)
    .map(
      ([name, lines]) =>
        `@utility ${name} {\n  @layer ${layerOf(name)} {\n    &:where(.${style} *) {\n${lines.map((line) => `      ${line}`).join("\n")}\n    }\n  }\n}\n`,
    )
    .join("\n");
}
