import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseSync } from "oxc-parser";

export const root = fileURLToPath(new URL("../", import.meta.url));
export const read = (path: string): string => readFileSync(join(root, path), "utf8");
export const exists = (path: string): boolean => {
  try {
    return statSync(join(root, path)).size >= 0;
  } catch {
    return false;
  }
};
export const list = (path: string): string[] => (exists(path) ? readdirSync(join(root, path)).sort() : []);
export const walk = (path: string): string[] =>
  list(path).flatMap((name) => (statSync(join(root, path, name)).isDirectory() ? walk(`${path}/${name}`) : [`${path}/${name}`]));

interface Node {
  type: string;
  start: number;
  end: number;
  [name: string]: unknown;
}

const isNode = (value: unknown): value is Node => typeof value === "object" && value !== null && typeof (value as Node).type === "string";

const visit = (node: unknown, see: (node: Node) => void): void => {
  if (Array.isArray(node)) for (const item of node) visit(item, see);
  else if (isNode(node)) {
    see(node);
    for (const value of Object.values(node)) if (typeof value === "object") visit(value, see);
  }
};

export interface Part {
  text: string;
  annotation: string;
  props: Record<string, string>;
  slots: string[];
  classes: string[];
}

export interface Module {
  exports: string[];
  parts: Record<string, Part>;
  types: Record<string, string>;
  variants: Record<string, Record<string, string[]>>;
  text: string;
}

const nameOf = (node: Node): string => String(node.name ?? node.value ?? "");
const matches = (text: string, pattern: RegExp): string[] => [...new Set([...text.matchAll(pattern)].map((match) => match[1]!))].sort();

export function parse(path: string): Module {
  const text = read(path);
  const { program } = parseSync(path, text);
  const slice = (node: unknown): string => (isNode(node) ? text.slice(node.start, node.end) : "");
  const found: Module = { exports: [], parts: {}, types: {}, variants: {}, text };

  const part = (name: string, declared: Node, params: Node[]): void => {
    const first = params[0];
    const props: Record<string, string> = {};
    if (first?.type === "ObjectPattern")
      for (const property of first.properties as Node[]) {
        if (property.type !== "Property") continue;
        const value = property.value as Node;
        props[nameOf(property.key as Node)] = value.type === "AssignmentPattern" ? slice(value.right) : "";
      }
    const body = slice(declared);
    found.parts[name] = {
      text: body,
      annotation: slice(first?.typeAnnotation),
      props,
      slots: matches(body, /data-slot"?[=:]\s*"([\w-]+)"/g),
      classes: matches(body, /\b(cn-[a-z0-9-]+)/g),
    };
  };

  visit(program, (node) => {
    if (node.type === "TSInterfaceDeclaration" || node.type === "TSTypeAliasDeclaration") found.types[nameOf(node.id as Node)] = slice(node);
    if (node.type === "ExportNamedDeclaration") {
      for (const item of node.specifiers as Node[]) found.exports.push(nameOf(item.exported as Node));
      const declaration = node.declaration as Node | null;
      if (declaration && !declaration.type.startsWith("TS")) {
        const names = declaration.type === "VariableDeclaration" ? (declaration.declarations as Node[]) : [declaration];
        for (const item of names) found.exports.push(nameOf(item.id as Node));
      }
    }
  });
  for (const outer of program.body as unknown as Node[]) {
    const node = outer.type === "ExportNamedDeclaration" || outer.type === "ExportDefaultDeclaration" ? (outer.declaration as Node | null) : outer;
    if (node?.type === "FunctionDeclaration") part(nameOf((node.id as Node | null) ?? { type: "", start: 0, end: 0, name: "default" }), node, node.params as Node[]);
    if (node?.type === "VariableDeclaration")
      for (const item of node.declarations as Node[]) {
        const init = item.init as Node | null;
        const name = nameOf(item.id as Node);
        if (init?.type === "ArrowFunctionExpression" || init?.type === "FunctionExpression") part(name, init, init.params as Node[]);
        else if (init?.type === "CallExpression" && /^(cva|variants)$/.test(slice(init.callee))) {
          const groups = slice(init);
          const named = /variants: (\w+)[,}\s]/.exec(groups)?.[1];
          const source = named ? (new RegExp(`const ${named} = ({[\\s\\S]*?\\n})`).exec(text)?.[1] ?? "") : groups;
          found.variants[name] = groupsOf(source);
        } else part(name, item, []);
      }
  }
  found.exports = [...new Set(found.exports)].sort();
  return found;
}

function groupsOf(source: string): Record<string, string[]> {
  const { program } = parseSync("variants.ts", `(${source})`);
  const groups: Record<string, string[]> = {};
  visit(program, (node) => {
    if (node.type !== "ObjectExpression") return;
    for (const property of node.properties as Node[]) {
      const value = property.value as Node | undefined;
      if (value?.type !== "ObjectExpression") continue;
      const inner = value.properties as Node[];
      if (inner.length > 0 && inner.every((item) => ["Literal", "TemplateLiteral", "ArrayExpression"].includes((item.value as Node | undefined)?.type ?? "")))
        groups[nameOf(property.key as Node)] = inner.map((item) => nameOf(item.key as Node));
    }
  });
  delete groups.defaultVariants;
  delete groups.defaults;
  return groups;
}
