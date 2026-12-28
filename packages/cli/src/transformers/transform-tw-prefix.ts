import { applyEdits } from "../codemod/edits.ts";
import { getReplacementText } from "../codemod/indentation.ts";
import { getJsxAttributes } from "../codemod/jsx-attributes.ts";
import { getPropertyName, isPropertyAssignment } from "../codemod/object-literals.ts";
import { getDescendants, getText, isCallExpression, parseTransformInput } from "../codemod/parse.ts";
import { types as t } from "../codemod/types.ts";
import { getProjectTailwindVersionFromConfig, type TailwindVersion } from "../get-project-info.ts";
import { getReferencedClassStrings, isClassAttribute, isVariantsCall } from "./class-names.ts";
import type { Transformer } from "./index.ts";
import { splitClassName } from "./transform-css-vars.ts";

export const transformTwPrefixes: Transformer = async (code, { config }) => {
  const prefix = config.tailwind?.prefix;
  if (!prefix) {
    return code;
  }
  const tailwindVersion = await getProjectTailwindVersionFromConfig(config);

  const file = parseTransformInput(code);
  if (!file) {
    return code;
  }

  const texts = new Map<t.StringLiteral, string>();
  for (const literal of getClassNameStrings(code, file)) {
    const text = texts.get(literal) ?? getText(code, literal);
    const prefixed = applyPrefix(text.replace(/"|'/g, ""), prefix, tailwindVersion);
    texts.set(literal, getReplacementText(code, literal.start!, `"${prefixed}"`));
  }

  return applyEdits(
    code,
    Array.from(texts, ([literal, text]) => ({
      start: literal.start!,
      end: literal.end!,
      text,
    })),
  );
};

export function getClassNameStrings(code: string, file: t.File) {
  const strings: t.StringLiteral[] = [];

  for (const call of getDescendants(file, isCallExpression)) {
    if (!isVariantsCall(getText(code, call.callee))) {
      continue;
    }

    const [base, options] = call.arguments;
    if (base?.type === "StringLiteral") {
      strings.push(base);
    }
    if (options?.type !== "ObjectExpression") {
      continue;
    }
    const variants = getPropertyAssignments(options).find((property) => getPropertyName(code, property) === "variants");
    for (const variant of variants ? getPropertyAssignments(variants) : []) {
      for (const property of getPropertyAssignments(variant)) {
        if (property.value.type === "StringLiteral") {
          strings.push(property.value);
        }
      }
    }
  }

  for (const { attribute } of getJsxAttributes(file)) {
    const name = getText(code, attribute.name);
    const { value } = attribute;

    if (isClassAttribute(name)) {
      if (value?.type === "StringLiteral") {
        strings.push(value);
      }
      if (value?.type === "JSXExpressionContainer") {
        const cn = getDescendants(value, isCallExpression).find((call) => getText(code, call.callee) === "cn");
        for (const arg of cn?.arguments ?? []) {
          strings.push(...getArgumentStrings(arg, { binary: true }));
        }
      }
    }

    if (name === "classNames" && value?.type === "JSXExpressionContainer") {
      for (const property of getPropertyAssignments(attribute)) {
        if (isCallExpression(property.value)) {
          for (const arg of property.value.arguments) {
            strings.push(...getArgumentStrings(arg, { binary: false }));
          }
        }
        if (property.value.type === "StringLiteral" && getPropertyName(code, property) !== "variant") {
          strings.push(property.value);
        }
      }
    }
  }

  return [...strings, ...getReferencedClassStrings(code, file).filter((literal) => !strings.includes(literal))];
}

export function getArgumentStrings(arg: t.CallExpression["arguments"][number], { binary }: { binary: boolean }) {
  const operands =
    arg.type === "ConditionalExpression"
      ? [arg.test, arg.consequent, arg.alternate]
      : binary &&
          (arg.type === "BinaryExpression" || arg.type === "LogicalExpression" || arg.type === "AssignmentExpression")
        ? [arg.left, arg.right]
        : [arg];

  return operands.filter((node) => node.type === "StringLiteral");
}

export function getPropertyAssignments(node: t.Node) {
  const objects = getDescendants(node, t.isObjectExpression);
  if (t.isObjectExpression(node)) {
    objects.unshift(node);
  }

  return objects
    .flatMap((object) => object.properties.filter(isPropertyAssignment))
    .sort((a, b) => a.start! - b.start!);
}

export function applyPrefix(input: string, prefix: string = "", tailwindVersion: TailwindVersion) {
  if (tailwindVersion === "v3") {
    return input
      .split(" ")
      .map((className) => {
        const [variant, value, modifier] = splitClassName(className);
        if (variant) {
          return modifier ? `${variant}:${prefix}${value}/${modifier}` : `${variant}:${prefix}${value}`;
        } else {
          return modifier ? `${prefix}${value}/${modifier}` : `${prefix}${value}`;
        }
      })
      .join(" ");
  }

  return input
    .split(" ")
    .map((className) => (className.indexOf(`${prefix}:`) === 0 ? className : `${prefix}:${className.trim()}`))
    .join(" ");
}

export function applyPrefixesCss(css: string, prefix: string, tailwindVersion: TailwindVersion) {
  const lines = css.split("\n");
  for (const line of lines) {
    if (line.includes("@apply")) {
      const originalTWCls = line.replace("@apply", "").trim();
      const prefixedTwCls = applyPrefix(originalTWCls, prefix, tailwindVersion);
      css = css.replace(originalTWCls, prefixedTwCls);
    }
  }
  return css;
}
