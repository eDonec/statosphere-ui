import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import postcss, { type AtRule, type Rule } from "postcss";
import { directed, split } from "./utilities.ts";

const from = new URL("../../../.reference/ui/apps/v4/registry/styles/", import.meta.url);
const to = new URL("../src/styles/", import.meta.url);

const drawn = new Map([
  ["cn-switch-thumb", "switch"],
  ["cn-checkbox-indicator", "checkbox"],
  ["cn-radio-group-indicator-icon", "radio-group-item"],
]);
const stoodOn = /^cn-(?:(?:button|toggle)(?:-(?:variant|size)-.+)?|input|textarea|label|separator|badge|dropdown-menu-.+)$/;
const applied = (name: string, params: string): string => {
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
    .flatMap(directed)
    .join(" ");
};

for (const file of readdirSync(from).filter((name) => /^style-\w+\.css$/.test(name))) {
  const style = file.slice(0, -4);
  const parts = new Map<string, string[]>();
  postcss.parse(readFileSync(new URL(file, from), "utf8")).walkRules((rule: Rule) => {
    if (rule.selector === `.${style}`) return;
    const [, name, rest = ""] = /^\.(cn-[\w-]+)(.*)$/.exec(rule.selector) ?? [];
    if (!name) throw new Error(`${file}: ${rule.selector}`);
    const lines = rule.nodes.filter((node): node is AtRule => node.type === "atrule").map((node) => `@apply ${applied(name, node.params)};`);
    const block = rest ? [`&${rest} {`, ...lines.map((line) => `  ${line}`), "}"] : lines;
    parts.set(name, [...(parts.get(name) ?? []), ...block]);
    if (name === "cn-sheet-overlay") parts.set("cn-sheet-backdrop", ["&::backdrop {", ...lines.map((line) => `  ${line}`), "}"]);
  });
  const utilities = [...parts].map(
    ([name, lines]) =>
      `@utility ${name} {\n  @layer ${stoodOn.test(name) ? "components.base" : "components"} {\n    &:where(.${style} *) {\n${lines.map((line) => `      ${line}`).join("\n")}\n    }\n  }\n}\n`,
  );
  writeFileSync(new URL(file, to), utilities.join("\n"));
}

const source = readFileSync(new URL("../themes.ts", from), "utf8");
const neutral = /cssVars: (\{[\s\S]*?\n    \}),/.exec(source)?.[1];
if (!neutral) throw new Error("themes.ts has no neutral theme");
const { light, dark } = new Function(`return ${neutral}`)() as Record<"light" | "dark", Record<string, string>>;
const block = (selector: string, values: Record<string, string>): string =>
  `${selector} {\n${Object.entries(values)
    .map(([name, value]) => `  --${name}: ${value};`)
    .join("\n")}\n}\n`;
writeFileSync(
  new URL("theme.css", to),
  `${block(":root", { ...light, "font-sans": "ui-sans-serif, system-ui, sans-serif", "font-heading": "var(--font-sans)", "font-mono": "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" })}\n${block(".dark", dark)}`,
);

const checks = { lucide: "CheckIcon", tabler: "IconCheck", hugeicons: "Tick02Icon", phosphor: "CheckIcon", remixicon: "RiCheckLine" };
writeFileSync(
  new URL("checks.css", to),
  Object.entries(checks)
    .map(([library, name]) => {
      const text = readFileSync(new URL(`../src/icons/${library}.tsx`, import.meta.url), "utf8");
      const svg = new RegExp(`const ${name} = [^\\n]*\\n\\s*(<svg.*</svg>)`).exec(text)?.[1];
      if (!svg) throw new Error(`${library} has no ${name}`);
      const image = svg
        .replace(/ (?:width|height|color|class|aria-hidden)=(?:"[^"]*"|\{[^}]*\})/g, "")
        .replace(" {...props}", "")
        .replace(/=\{(\d+)\}/g, '="$1"')
        .replaceAll("currentColor", "black");
      return `@utility cn-check-${library} {\n  &::before {\n    mask: url('data:image/svg+xml,${encodeURIComponent(image).replace(/%20|%22|%2F|%3A|%3D/g, (code) => decodeURIComponent(code))}') center / contain no-repeat;\n  }\n}\n`;
    })
    .join("\n"),
);
