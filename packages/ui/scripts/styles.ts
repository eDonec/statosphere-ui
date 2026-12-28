import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import postcss, { type AtRule, type Rule } from "postcss";

const from = new URL("../../../.reference/ui/apps/v4/registry/styles/", import.meta.url);
const to = new URL("../src/styles/", import.meta.url);

for (const file of readdirSync(from).filter((name) => /^style-\w+\.css$/.test(name))) {
  const style = file.slice(0, -4);
  const parts = new Map<string, string[]>();
  postcss.parse(readFileSync(new URL(file, from), "utf8")).walkRules((rule: Rule) => {
    if (rule.selector === `.${style}`) return;
    const [, name, rest = ""] = /^\.(cn-[\w-]+)(.*)$/.exec(rule.selector) ?? [];
    if (!name) throw new Error(`${file}: ${rule.selector}`);
    const applied = rule.nodes.filter((node): node is AtRule => node.type === "atrule").map((node) => `@apply ${node.params};`);
    const block = rest ? [`&${rest} {`, ...applied.map((line) => `  ${line}`), "}"] : applied;
    parts.set(name, [...(parts.get(name) ?? []), ...block]);
  });
  const utilities = [...parts].map(
    ([name, lines]) =>
      `@utility ${name} {\n  @layer components {\n    &:where(.${style} *) {\n${lines.map((line) => `      ${line}`).join("\n")}\n    }\n  }\n}\n`,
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
