import type { Config } from "../get-config.ts";
import { DEFAULT_COMPONENTS, DEFAULT_UTILS } from "../get-config.ts";

export function getInitAliasDefaults(componentsAlias: string, existingAliases?: Config["aliases"]) {
  const derivedLib = existingAliases?.lib ?? deriveAliasFromComponents(componentsAlias, "lib");

  return {
    ui: existingAliases?.ui ?? deriveAliasFromComponents(componentsAlias, "ui"),
    lib: derivedLib,
    hooks: existingAliases?.hooks ?? deriveAliasFromComponents(componentsAlias, "hooks"),
    utils: existingAliases?.utils ?? deriveAliasFromComponents(componentsAlias, "utils", derivedLib),
  };
}

export function deriveAliasFromComponents(
  componentsAlias: string,
  kind: "ui" | "lib" | "hooks" | "utils",
  libAlias?: string,
) {
  const alias = componentsAlias || DEFAULT_COMPONENTS;

  if (kind === "ui") {
    return `${alias}/ui`;
  }

  if (kind === "utils") {
    const resolvedLib = libAlias || replaceComponentsAliasTail(alias, "lib");
    return resolvedLib ? `${resolvedLib}/utils` : DEFAULT_UTILS;
  }

  return replaceComponentsAliasTail(alias, kind);
}

function replaceComponentsAliasTail(alias: string, kind: "lib" | "hooks") {
  if (alias === "components") {
    return kind;
  }

  if (alias.endsWith("/components")) {
    return `${alias.slice(0, -"/components".length)}/${kind}`;
  }

  if (alias.endsWith("components") && !alias.includes("/")) {
    return `${alias.slice(0, -"components".length)}${kind}`;
  }

  return "";
}
