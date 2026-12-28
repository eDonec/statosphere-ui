import { getJsxAttributes, removeJsxAttributes } from "../codemod/jsx-attributes.ts";
import { getDescendants, getText, isCallExpression, parseTransformInput } from "../codemod/parse.ts";
import { type Literal, StringLiterals } from "../codemod/string-literals.ts";
import type { types as t } from "../codemod/types.ts";
import { isClassAttribute, isVariantsCall } from "./class-names.ts";
import type { Transformer } from "./index.ts";
import { transformSourceText } from "./source-text.ts";

const PRESERVED_CN_MARKERS = new Set(["cn-font-heading"]);
const CN_MARKER_REGEX = /\bcn-(?!check-)[a-z-]+\b/;

function isRemovableCnMarker(token: string) {
  return CN_MARKER_REGEX.test(token) && !PRESERVED_CN_MARKERS.has(token);
}

export function stripCnMarkers(className: string) {
  return className
    .split(/\s+/)
    .filter((token) => token.length > 0 && !isRemovableCnMarker(token))
    .join(" ");
}

function hasRemovableCnMarker(className: string) {
  return className.split(/\s+/).some(isRemovableCnMarker);
}

function processStringLiteral(literals: StringLiterals, node: Literal) {
  const currentValue = literals.getValue(node);
  if (!hasRemovableCnMarker(currentValue)) {
    return;
  }

  const newValue = stripCnMarkers(currentValue);
  if (newValue !== currentValue) {
    literals.setValue(node, newValue);
  }
}

function processStringLiterals(literals: StringLiterals, node: t.Node) {
  for (const stringLit of literals.getStringLiterals(node)) {
    processStringLiteral(literals, stringLit);
  }

  for (const templateLit of literals.getTemplateLiterals(node)) {
    processStringLiteral(literals, templateLit);
  }
}

function cleanup(code: string) {
  const file = parseTransformInput(code);
  if (!file) {
    return code;
  }

  const attributesToRemove: number[] = [];
  const literals = new StringLiterals(code, file);

  getJsxAttributes(file).forEach(({ attribute }, index) => {
    const attrName = getText(code, attribute.name);
    if (!isClassAttribute(attrName) && attrName !== "classNames") {
      return;
    }

    const initializer = attribute.value;

    if (initializer?.type === "StringLiteral") {
      const currentValue = literals.getValue(initializer);
      if (hasRemovableCnMarker(currentValue)) {
        const newValue = stripCnMarkers(currentValue);
        if (newValue === "") {
          attributesToRemove.push(index);
        } else if (newValue !== currentValue) {
          literals.setValue(initializer, newValue);
        }
      }
    }

    if (initializer?.type === "JSXExpressionContainer") {
      processStringLiterals(literals, initializer);
    }
  });

  return cleanupCalls(removeJsxAttributes(literals.apply(), attributesToRemove));
}

function cleanupCalls(code: string) {
  const file = parseTransformInput(code);
  if (!file) {
    return code;
  }

  const literals = new StringLiterals(code, file);
  const calls = getDescendants(file, isCallExpression);

  for (const call of calls) {
    if (!isVariantsCall(getText(code, call.callee))) {
      continue;
    }

    for (const arg of call.arguments) {
      if (arg.type === "StringLiteral") {
        processStringLiteral(literals, arg);
        continue;
      }
      if (arg.type === "TemplateLiteral" && arg.expressions.length === 0) {
        processStringLiteral(literals, arg);
        continue;
      }
      processStringLiterals(literals, arg);
    }
  }

  for (const call of calls) {
    if (getText(code, call.callee) !== "mergeProps") {
      continue;
    }

    processStringLiterals(literals, call);
  }

  return literals.apply();
}

export const transformCleanup: Transformer = cleanup;

export async function cleanupMarkers(source: string) {
  return transformSourceText(source, cleanup);
}
