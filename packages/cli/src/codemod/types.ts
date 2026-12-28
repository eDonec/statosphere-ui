import type { Node } from "@babel/types";
import { VISITOR_KEYS as KEYS } from "./visitor-keys.ts";

export type * from "@babel/types";

const NONE: string[] = [];

export const VISITOR_KEYS: Record<string, string[]> = new Proxy(KEYS, {
  get: (keys, type: string) => keys[type] ?? NONE,
});

const is =
  <T extends Node["type"]>(type: T) =>
  (node: unknown): node is Extract<Node, { type: T }> =>
    (node as Node | null | undefined)?.type === type;

export const isNode = (value: unknown): value is Node =>
  typeof value === "object" && value !== null && typeof (value as Node).type === "string";

export const isArrayExpression = is("ArrayExpression");
export const isArrayPattern = is("ArrayPattern");
export const isDirectiveLiteral = is("DirectiveLiteral");
export const isFunctionDeclaration = is("FunctionDeclaration");
export const isIdentifier = is("Identifier");
export const isImportSpecifier = is("ImportSpecifier");
export const isJSXAttribute = is("JSXAttribute");
export const isJSXElement = is("JSXElement");
export const isJSXOpeningElement = is("JSXOpeningElement");
export const isObjectExpression = is("ObjectExpression");
export const isObjectPattern = is("ObjectPattern");
export const isObjectProperty = is("ObjectProperty");
export const isStringLiteral = is("StringLiteral");
export const isTemplateLiteral = is("TemplateLiteral");
export const isTSInterfaceDeclaration = is("TSInterfaceDeclaration");
export const isVariableDeclaration = is("VariableDeclaration");

export const isFunction = (
  node: unknown,
): node is Extract<
  Node,
  { type: "FunctionDeclaration" | "FunctionExpression" | "ArrowFunctionExpression" | "ObjectMethod" | "ClassMethod" }
> =>
  /^(?:FunctionDeclaration|FunctionExpression|ArrowFunctionExpression|ObjectMethod|ClassMethod)$/.test(
    (node as Node | null | undefined)?.type ?? "",
  );

export function traverseFast(node: Node | null | undefined, enter: (node: Node) => void) {
  if (!node) {
    return;
  }
  enter(node);
  for (const key of VISITOR_KEYS[node.type]) {
    const value = (node as unknown as Record<string, Node | (Node | null)[] | null | undefined>)[key];
    if (Array.isArray(value)) {
      for (const child of value) {
        traverseFast(child, enter);
      }
    } else {
      traverseFast(value, enter);
    }
  }
}

export * as types from "./types.ts";
