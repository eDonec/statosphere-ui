import { applyEdits, type TextEdit } from "../../src/codemod/edits.ts";
import { getDescendants, getText, isCallExpression, parseModule } from "../../src/codemod/parse.ts";
import { types as t } from "../../src/codemod/types.ts";

interface Merge {
  name: string;
  args: string[];
  statement: t.VariableDeclaration;
  scope: t.Node;
}

const isInside = (node: t.Node, container: t.Node) => container.start! <= node.start! && node.end! <= container.end!;

export function mergeClassTemplates(code: string, filename: string) {
  const file = parseModule(code);
  const scopes = getDescendants(file, t.isFunction);
  const merges = getDescendants(file, t.isVariableDeclaration).flatMap((statement): Merge[] => {
    const [declaration] = statement.declarations;
    const init = declaration.init;
    const scope = scopes.filter((candidate) => isInside(statement, candidate)).at(-1);
    return scope &&
      statement.declarations.length === 1 &&
      declaration.id.type === "Identifier" &&
      init &&
      isCallExpression(init) &&
      getText(code, init.callee) === "cn"
      ? [{ name: declaration.id.name, args: init.arguments.map((arg) => getText(code, arg)), statement, scope }]
      : [];
  });
  const given = getDescendants(file, t.isObjectPattern).flatMap((pattern) => {
    const scope = scopes.filter((candidate) => isInside(pattern, candidate)).at(-1) ?? file;
    return pattern.properties.flatMap((property) =>
      property.type === "ObjectProperty" &&
      property.key.type === "Identifier" &&
      property.key.name === "class" &&
      property.value.type === "Identifier"
        ? [{ name: property.value.name, scope }]
        : [],
    );
  });
  const isGiven = (node: t.Node) =>
    node.type === "Identifier" && given.some(({ name, scope }) => name === node.name && isInside(node, scope));
  const mergeOf = (node: t.Node) =>
    node.type === "Identifier"
      ? merges.filter(({ name, scope }) => name === node.name && isInside(node, scope)).at(-1)
      : undefined;

  const edits: TextEdit[] = [];
  const inlined = new Set<t.Node>();
  const used = new Set<Merge>();
  for (const template of getDescendants(file, t.isTemplateLiteral)) {
    const [first, ...rest] = template.expressions;
    if (!first) {
      continue;
    }
    const merge = template.quasis[0].value.raw === "" ? mergeOf(first) : undefined;
    const others = merge ? rest : template.expressions;
    const unmerged = others.find((other) => mergeOf(other) || isGiven(other));
    if (unmerged) {
      throw new Error(
        `${filename}: the class ${getText(code, template)} joins "${getText(code, unmerged)}" without cn(), so the classes given to the component would not win. Start the template with a constant made by cn().`,
      );
    }
    if (!merge) {
      continue;
    }
    const own = rest.flatMap((expression, index) => {
      const text = template.quasis[index + 1].value.raw.trim();
      return [...(text ? [JSON.stringify(text)] : []), getText(code, expression)];
    });
    const last = template.quasis.at(-1)!.value.raw.trim();
    const [base, ...looks] = merge.args;
    edits.push({
      start: template.start!,
      end: template.end!,
      text: `cn(${[base, ...own, ...(last ? [JSON.stringify(last)] : []), ...looks].join(", ")})`,
    });
    inlined.add(first);
    used.add(merge);
  }

  for (const merge of used) {
    const isUsedElsewhere = getDescendants(merge.scope, t.isIdentifier).some(
      (node) => node.name === merge.name && !inlined.has(node) && !isInside(node, merge.statement),
    );
    if (!isUsedElsewhere) {
      const start = code.lastIndexOf("\n", merge.statement.start!) + 1;
      edits.push({ start, end: code.indexOf("\n", merge.statement.end!) + 1, text: "" });
    }
  }

  return applyEdits(code, edits);
}
