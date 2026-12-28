import { getDescendants, getText, isCallExpression } from "../codemod/parse.ts";
import { types as t } from "../codemod/types.ts";

export const isClassAttribute = (name: string) => name === "className" || name === "class";

export const isVariantsCall = (name: string) => name === "cva" || name === "variants";

export function getReferencedClassStrings(code: string, file: t.File) {
  const constants = new Map<string, t.Expression>();
  for (const statement of file.program.body) {
    const declaration = statement.type === "ExportNamedDeclaration" ? statement.declaration : statement;
    for (const { id, init } of declaration?.type === "VariableDeclaration" ? declaration.declarations : []) {
      if (id.type === "Identifier" && init) {
        constants.set(id.name, init);
      }
    }
  }

  const strings: t.StringLiteral[] = [];
  const followed = new Set<string>();
  const follow = (node: t.Node | null | undefined, isReference: boolean): void => {
    switch (node?.type) {
      case "StringLiteral":
        if (isReference) {
          strings.push(node);
        }
        return;
      case "Identifier": {
        const init = constants.get(node.name);
        if (init && !followed.has(node.name)) {
          followed.add(node.name);
          follow(init, true);
        }
        return;
      }
      case "MemberExpression":
      case "OptionalMemberExpression":
        return follow(node.object, isReference);
      case "TSAsExpression":
      case "TSSatisfiesExpression":
      case "ParenthesizedExpression":
        return follow(node.expression, isReference);
      case "ConditionalExpression":
        follow(node.consequent, isReference);
        return follow(node.alternate, isReference);
      case "LogicalExpression":
        return follow(node.right, isReference);
      case "ArrayExpression":
        return node.elements.forEach((element) => {
          follow(element, isReference);
        });
      case "ObjectExpression":
        return node.properties.forEach((property) => {
          if (property.type === "ObjectProperty") {
            follow(property.value, isReference);
          }
        });
      case "TemplateLiteral":
        return node.expressions.forEach((expression) => {
          follow(expression, isReference);
        });
    }
  };

  for (const call of getDescendants(file, isCallExpression)) {
    const name = getText(code, call.callee);
    if (name === "cn") {
      call.arguments.forEach((argument) => {
        follow(argument, false);
      });
    } else if (isVariantsCall(name)) {
      follow(call.arguments[0], false);
      const options = call.arguments[1];
      const groups =
        options?.type === "ObjectExpression"
          ? options.properties.find(
              (property): property is t.ObjectProperty =>
                property.type === "ObjectProperty" && getText(code, property.key) === "variants",
            )
          : undefined;
      follow(groups?.value, false);
    }
  }
  for (const attribute of getDescendants(file, t.isJSXAttribute)) {
    if (isClassAttribute(getText(code, attribute.name)) && attribute.value?.type === "JSXExpressionContainer") {
      follow(attribute.value.expression, false);
    }
  }

  return strings;
}
