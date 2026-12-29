import postcss, { type AtRule } from "postcss";
import type { StyleMap } from "../../src/styles/create-style-map.ts";

const STYLE_SCOPE = /^&:where\(\.style-[\w-]+ \*\)$/;

const starred = (params: string): string =>
  params
    .replaceAll(
      /\[&([>_])\*\[data-([\w-]+)([^\]]*)\]\]:/g,
      (_, by: string, name: string, state: string) => `[&${by}*]:data-${state ? `[${name}${state}]` : name}:`,
    )
    .replaceAll(/\[&([>_]):is\(((?:[^()]|\([^()]*\))*)\)\]:/g, "[&$1*]:[$2]:")
    .replaceAll("[&_*]:", "**:")
    .replaceAll("[&>*]:", "*:");

export function readStyleMap(css: string): StyleMap {
  const styles: StyleMap = {};
  postcss.parse(css).walkAtRules("utility", (utility) => {
    const classes: string[] = [];
    utility.walkAtRules("apply", (apply) => {
      const variants = getSelectors(apply, utility)
        .map((selector) => `[${selector.replace(/\s+/g, "_")}]:`)
        .join("");
      const names = starred(apply.params).split(/\s+/);
      classes.push(...names.map((name) => `${variants}${name}`));
    });
    if (classes.length > 0) {
      styles[utility.params] = classes.join(" ");
    }
  });
  return styles;
}

function getSelectors(apply: AtRule, utility: AtRule) {
  const selectors: string[] = [];
  for (
    let node: postcss.Container | postcss.Document | undefined = apply.parent;
    node && node !== utility;
    node = node.parent
  ) {
    if (node.type === "rule" && !STYLE_SCOPE.test((node as postcss.Rule).selector)) {
      selectors.unshift((node as postcss.Rule).selector);
    }
  }
  return selectors;
}
