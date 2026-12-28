import { parseTransformInput } from "../codemod/parse.ts";
import { StringLiterals } from "../codemod/string-literals.ts";
import type { registryBaseColorSchema } from "../schema/schema.ts";
import type { z } from "../schema/z.ts";
import type { Transformer } from "./index.ts";

export const transformCssVars: Transformer = (code, { config, baseColor }) => {
  if (config.tailwind?.cssVariables || !baseColor?.inlineColors) {
    return code;
  }

  const file = parseTransformInput(code);
  if (!file) {
    return code;
  }

  const literals = new StringLiterals(code, file);
  for (const literal of literals.getStringLiterals()) {
    const raw = literals.getValue(literal);
    const mapped = applyColorMapping(raw, baseColor.inlineColors).trim();
    if (mapped !== raw) {
      literals.setValue(literal, mapped);
    }
  }

  return literals.apply();
};

export function splitClassName(className: string): (string | null)[] {
  if (!className.includes("/") && !className.includes(":")) {
    return [null, className, null];
  }

  let lastColonIndex = -1;
  let bracketDepth = 0;
  for (let i = className.length - 1; i >= 0; i--) {
    const char = className[i];
    if (char === "]") bracketDepth++;
    else if (char === "[") bracketDepth--;
    else if (char === ":" && bracketDepth === 0) {
      lastColonIndex = i;
      break;
    }
  }

  let variant: string | null = null;
  let nameWithAlpha: string;

  if (lastColonIndex === -1) {
    nameWithAlpha = className;
  } else {
    variant = className.slice(0, lastColonIndex);
    nameWithAlpha = className.slice(lastColonIndex + 1);
  }

  const slashIndex = nameWithAlpha.lastIndexOf("/");
  if (slashIndex === -1) {
    return [variant, nameWithAlpha, null];
  }

  const name = nameWithAlpha.slice(0, slashIndex);
  const alpha = nameWithAlpha.slice(slashIndex + 1);

  return [variant, name, alpha];
}

const PREFIXES = ["bg-", "text-", "border-", "ring-offset-", "ring-"];

export function applyColorMapping(input: string, mapping: z.infer<typeof registryBaseColorSchema>["inlineColors"]) {
  if (input.includes(" border ")) {
    input = input.replace(" border ", " border border-border ");
  }

  const classNames = input.split(" ");
  const lightMode = new Set<string>();
  const darkMode = new Set<string>();
  for (const className of classNames) {
    const [variant, value, modifier] = splitClassName(className);
    const prefix = PREFIXES.find((prefix) => value?.startsWith(prefix));
    if (!prefix) {
      lightMode.add(className);
      continue;
    }

    const needle = value?.replace(prefix, "");
    if (needle && needle in mapping.light) {
      lightMode.add(
        [variant, `${prefix}${mapping.light[needle]}`].filter(Boolean).join(":") + (modifier ? `/${modifier}` : ""),
      );

      darkMode.add(
        ["dark", variant, `${prefix}${mapping.dark[needle]}`].filter(Boolean).join(":") +
          (modifier ? `/${modifier}` : ""),
      );
      continue;
    }

    lightMode.add(className);
  }

  return [...Array.from(lightMode), ...Array.from(darkMode)].join(" ").trim();
}
