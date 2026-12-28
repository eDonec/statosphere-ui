import type { Config } from "../get-config.ts";
import { getProjectInfo } from "../get-project-info.ts";
import type { registryResolvedItemsTreeSchema } from "../schema/schema.ts";
import type { z } from "../schema/z.ts";

const ROOT_FONT_VARIABLES = new Set(["--font-sans", "--font-serif", "--font-mono"]);

export async function massageTreeForFonts(tree: z.infer<typeof registryResolvedItemsTreeSchema>, config: Config) {
  if (!tree.fonts?.length) {
    return tree;
  }

  const projectInfo = await getProjectInfo(config.resolvedPaths.cwd);

  if (!projectInfo) {
    return tree;
  }

  tree.cssVars ??= {};
  tree.cssVars.theme ??= {};

  for (const font of tree.fonts) {
    const fontName = font.name.replace("font-", "");
    const fontSourceDependency = font.font.dependency ?? `@fontsource-variable/${fontName}`;
    tree.dependencies ??= [];
    tree.dependencies.push(fontSourceDependency);
    tree.css ??= {};
    tree.css[`@import "${fontSourceDependency}"`] = {};
    tree.cssVars.theme[font.font.variable] = font.font.family;
  }

  if (tree.fonts.length > 0) {
    const groups = new Map<string, string[]>();

    for (const font of tree.fonts) {
      const selector = font.font.selector ?? getDefaultFontSelector(font.font.variable);
      if (!selector) {
        continue;
      }

      const cls = font.font.variable.replace("--", "");
      if (!groups.has(selector)) {
        groups.set(selector, []);
      }
      groups.get(selector)!.push(cls);
    }

    tree.css ??= {};
    tree.css["@layer base"] ??= {};

    for (const [selector, classes] of Array.from(groups.entries())) {
      const fontClasses = classes.join(" ");
      tree.css["@layer base"][selector] ??= {};
      const existingApplyKey = Object.keys(tree.css["@layer base"][selector]).find((key) => key.startsWith("@apply "));
      if (existingApplyKey) {
        delete tree.css["@layer base"][selector][existingApplyKey];
        tree.css["@layer base"][selector][`${existingApplyKey} ${fontClasses}`] = {};
      } else {
        tree.css["@layer base"][selector][`@apply ${fontClasses}`] = {};
      }
    }
  }

  return tree;
}

function getDefaultFontSelector(variable: string) {
  return ROOT_FONT_VARIABLES.has(variable) ? "html" : null;
}
