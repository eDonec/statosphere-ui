import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { recast } from "../parity/cast.ts";

const root = resolve(import.meta.dirname, "..");
const preview = process.argv.includes("--preview");
const from = `${root}/.reference/ui/apps/v4/${preview ? "registry/bases/base/examples" : "examples/base"}`;
const to = `${root}/apps/www/src/${preview ? "previews" : "examples"}`;

const attributes: Record<string, string> = {
  className: "class",
  htmlFor: "for",
  readOnly: "readonly",
  tabIndex: "tabindex",
  autoFocus: "autofocus",
  autoComplete: "autocomplete",
  maxLength: "maxlength",
  spellCheck: "spellcheck",
  inputMode: "inputmode",
  colSpan: "colspan",
  srcSet: "srcset",
  strokeWidth: "stroke-width",
  strokeLinecap: "stroke-linecap",
  strokeLinejoin: "stroke-linejoin",
};

function port(source: string): string {
  let text = source
    .replace(/^"use client"\n+/, "")
    .replace(/^import \* as React from "react"\n/m, "")
    .replace(/^import \{[^}]*\} from "react"\n/m, "")
    .replace(/import \{\s*useTranslation,\s*type Translations,\s*\} from "@\/components\/language-selector"\n/, "")
    .replace(/"@\/styles\/base-\w+\/ui(-rtl)?\//g, '"@statosphere/ui/')
    .replace(/"@\/registry\/bases\/base\/ui\//g, '"@statosphere/ui/')
    .replace(/"@\/registry\/bases\/base\/components\/example"/g, '"./example"')
    .replace(/import \{ IconPlaceholder \} from "[^"]*"/, 'import { Icon } from "@statosphere/ui/icons"')
    .replace(/\bIconPlaceholder\b/g, "Icon")
    .replace(/\bReact\.Fragment\b/g, "Fragment")
    .replace(/\bReact\.useId\(\)/g, "$id()")
    .replace(/"lucide-react"/g, '"@statosphere/ui/icons/lucide"')
    .replace(/"@tabler\/icons-react"/g, '"@statosphere/ui/icons/tabler"')
    .replace(/ key=\{[^}]*\}/g, "")
    .replace(/(<(?:Input|InputGroupInput|input)\b[^>]*?) defaultValue=/g, "$1 value=")
    .replace(/&apos;/g, "'");
  for (const [name, own] of Object.entries(attributes)) text = text.replace(new RegExp(`(\\s)${name}(?=[=\\s/>])`, "g"), `$1${own}`);

  for (const [whole, name, setter, value] of [...text.matchAll(/const \[(\w+), (\w+)\] = (?:React\.)?useState(?:<[^(]*>)?\(([\s\S]*?)\)\n/g)]) {
    text = text
      .replace(whole, `let ${name} = $state(${value});\n`)
      .replace(new RegExp(`=\\{${setter}\\}`, "g"), `={(value) => (${name} = value)}`)
      .replace(new RegExp(`\\b${setter}\\(((?:[^()]|\\([^()]*\\))*)\\)`, "g"), `(${name} = $1)`);
  }

  if (text.includes("useTranslation(")) {
    text = text
      .replace(/const translations: Translations(?:<[^=]*>)? = \{/, "const texts = {")
      .replace(/\n {2}(en|ar|he): \{\n\s+dir: "\w+",\n(?:\s+locale: [^\n]*\n)?\s+values: \{([\s\S]*?)\n {4}\},\n {2}\},/g, (_, language: string, values: string) => `\n  ${language}: {${values.replace(/\n {2}/g, "\n")}\n  },`)
      .replace(/const \{([^}]*)\} = useTranslation\(\s*translations,\s*"ar"\s*\)/, (_, names: string) =>
        `const { ${["language", "dir"].filter((name) => name === "language" || names.includes(name)).join(", ")} } = $use(Translation);\n  const t = texts[language];`);
    const last = [...text.matchAll(/^import [\s\S]*?from "[^"]+"\n/gm)].at(-1)!;
    const end = last.index + last[0].length;
    text = `${text.slice(0, end)}import { Translation } from "../lib/language";\n${text.slice(end)}`;
  }

  return text
    .replace(/^export function /m, "export default function ")
    .replace(/^(import [\s\S]*?from "[^"]+")\n/gm, "$1;\n")
    .replace(/;\n\nimport/g, ";\nimport")
    .replace(/^(\}|\) as const|\})\n(?=\n|$)/gm, "$1\n")
    .replace(/^( {2}return [^\n(]*[^;\n(])\n/gm, "$1;\n")
    .replace(/^ {2}\)\n\}/gm, "  );\n}")
    .replace(/^(const texts = \{[\s\S]*?\n\})\n/m, "$1;\n");
}

const force = process.argv.includes("--force");
for (const name of process.argv.slice(2).filter((argument) => !argument.startsWith("--"))) {
  const target = `${to}/${name}.tsx`;
  if (existsSync(target) && !force) {
    console.log(`${name} is there already`);
    continue;
  }
  writeFileSync(target, port(recast(readFileSync(`${from}/${name}.tsx`, "utf8"), name)));
  console.log(`${name} is a first draft: read it, then check it`);
}
