import {
  applyEdits,
  ForgottenNodeError,
  getTextEdit,
  SyntaxErrorInsertedError,
  type TextEdit,
} from "../codemod/edits.ts";
import { getReplacementText } from "../codemod/indentation.ts";
import { getJsxAttributes, removeJsxAttributes } from "../codemod/jsx-attributes.ts";
import { getNamedImportNames, removeNamedImport } from "../codemod/named-imports.ts";
import { getDescendants, getText, isCallExpression, parseMaskingLines, parseTransformInput } from "../codemod/parse.ts";
import { getImportDeclarationInsertion, getStatementsWithComments, removeStatement } from "../codemod/statements.ts";
import { types as t } from "../codemod/types.ts";
import { type IconLibrary, type IconLibraryName, iconLibraries } from "../icons/libraries.ts";
import type { Transformer } from "./index.ts";

export const transformIcons: Transformer = (source, { config }) => {
  const iconLibrary = config.iconLibrary;

  if (!iconLibrary || !(iconLibrary in iconLibraries)) {
    return source;
  }

  return transformPlaceholders(setIconLibrary(source, iconLibrary), iconLibrary as IconLibraryName);
};

const LIBRARY_LOOKUP = "$use(IconLibrary)";

function setIconLibrary(code: string, iconLibrary: string) {
  const file = code.includes(LIBRARY_LOOKUP) ? parseTransformInput(code) : undefined;
  if (!file) {
    return code;
  }

  const edits = getDescendants(file, isCallExpression)
    .filter((call) => getText(code, call) === LIBRARY_LOOKUP)
    .map((call): TextEdit => ({ start: call.start!, end: call.end!, text: JSON.stringify(iconLibrary) }));
  const edited = applyEdits(code, edits);

  const program = parseTransformInput(edited)!.program;
  const statements = getStatementsWithComments(edited, program);
  const index = statements.findIndex(
    ({ node }) => node?.type === "ImportDeclaration" && getNamedImportNames(edited, node).includes("IconLibrary"),
  );
  if (index === -1) {
    return edited;
  }
  const declaration = statements[index].node as t.ImportDeclaration;
  const names = getNamedImportNames(edited, declaration);
  return names.length > 1
    ? removeNamedImport(edited, declaration, names.indexOf("IconLibrary"))
    : removeStatement(edited, statements, index);
}

function transformPlaceholders(code: string, targetLibrary: IconLibraryName) {

  const parsed = parseTransformInput(code);
  const input = parsed
    ? { code, file: parsed }
    : /IconPlaceholder|icon-placeholder/.test(code)
      ? parseMaskingLines(code)
      : undefined;
  if (!input) {
    return code;
  }
  const { code: source, file } = input;

  const libraryConfig = iconLibraries[targetLibrary];
  const transformedIcons: string[] = [];
  const jsxEdits: TextEdit[] = [];

  const placeholders = getDescendants(
    file,
    (node): node is t.JSXElement =>
      isSelfClosingElement(node) && getText(source, node.openingElement.name) === "IconPlaceholder",
  );
  for (const element of placeholders) {
    const transformed = transformPlaceholder(source, element, targetLibrary, libraryConfig);
    if (!transformed) {
      continue;
    }

    const { icon, text, isTagName } = transformed;
    if (!transformedIcons.includes(icon)) {
      transformedIcons.push(icon);
    }

    if (isTagName && icon.startsWith("{") && !isJsxChild(file, element)) {
      throw new SyntaxErrorInsertedError();
    }

    jsxEdits.push({ start: element.start!, end: element.end!, text });
  }

  const importEdit = getTextEdit(
    code,
    applyEditsInTurn(code, transformImports(source, transformedIcons, libraryConfig)),
  );
  if (jsxEdits.every((edit) => edit.end <= importEdit.start || edit.start >= importEdit.end)) {
    return applyEdits(code, [importEdit, ...jsxEdits]);
  }

  const jsxCode = applyEdits(code, jsxEdits);
  return applyEditsInTurn(jsxCode, transformImports(jsxCode, transformedIcons, libraryConfig));
}

function transformPlaceholder(
  code: string,
  placeholder: t.JSXElement,
  targetLibrary: IconLibraryName,
  libraryConfig: IconLibrary,
) {
  let text = getText(code, placeholder);
  const replaceElement = (newText: string) => {
    if (getDescendants(placeholder, isSelfClosingElement).length > 0) {
      throw new ForgottenNodeError();
    }
    return getReplacementText(code, placeholder.start!, newText);
  };

  const { attributes } = parseElement(text);
  const targetIndex = attributes.findIndex(
    ({ attribute, isOwn }) => isOwn && getText(text, attribute.name) === targetLibrary,
  );
  if (targetIndex === -1) {
    return undefined;
  }

  const initializer = attributes[targetIndex].attribute.value;
  const icon = initializer && getText(text, initializer).replace(/^["']|["']$/g, "");
  if (!icon) {
    return undefined;
  }

  text = removeJsxAttributes(text, [targetIndex]);
  text = removeJsxAttributes(
    text,
    parseElement(text).attributes.flatMap(({ attribute, isOwn }, index) =>
      isOwn && getText(text, attribute.name) in iconLibraries ? [index] : [],
    ),
  );

  const { element } = parseElement(text);
  const userAttributes = element.attributes.map((attribute) => getText(text, attribute)).join(" ");
  const renameTag = () => text.slice(0, element.name.start!) + icon + text.slice(element.name.end!);

  const usageMatch = libraryConfig.usage.match(/<(\w+)([^>]*)\s*\/>/);
  if (!usageMatch) {
    return { icon, text: renameTag(), isTagName: true };
  }

  const [, componentName, defaultPropsStr] = usageMatch;

  if (componentName === "ICON") {
    return {
      icon,
      text: userAttributes.trim() ? replaceElement(`<${icon} ${userAttributes} />`) : renameTag(),
      isTagName: true,
    };
  }

  const existingPropNames = new Set(
    element.attributes.flatMap((attribute) =>
      attribute.type === "JSXAttribute" ? [getText(text, attribute.name)] : [],
    ),
  );

  const defaultPropsToAdd = defaultPropsStr
    .replace(/\{ICON\}/g, `{${icon}}`)
    .trim()
    .split(/\s+(?=\w+=)/)
    .filter((prop) => {
      const propName = prop.split("=")[0];
      return propName && !existingPropNames.has(propName);
    });

  const allProps = [...defaultPropsToAdd, userAttributes].filter(Boolean).join(" ");

  return {
    icon,
    text: replaceElement(`<${componentName} ${allProps} />`),
    isTagName: false,
  };
}

function parseElement(text: string) {
  const file = parseTransformInput(text)!;
  const statement = file.program.body[0] as t.ExpressionStatement;
  const element = (statement.expression as t.JSXElement).openingElement;

  return {
    element,
    attributes: getJsxAttributes(file).map((attribute) => ({
      ...attribute,
      isOwn: attribute.element === element,
    })),
  };
}

function isSelfClosingElement(node: t.Node): node is t.JSXElement {
  return node.type === "JSXElement" && node.openingElement.selfClosing;
}

function isJsxChild(file: t.File, element: t.JSXElement) {
  let isChild = false;
  t.traverseFast(file, (node) => {
    if (node.type === "JSXElement" || node.type === "JSXFragment") {
      isChild ||= node.children.includes(element);
    }
  });

  return isChild;
}

function transformImports(code: string, transformedIcons: string[], libraryConfig: IconLibrary) {
  const edits: TextEdit[] = [];
  const file = parseTransformInput(code);
  if (!file) {
    return edits;
  }

  let offset = 0;
  for (const declaration of getImportDeclarations(file)) {
    if (getText(code, declaration.source).includes("icon-placeholder")) {
      const edited = removeIconPlaceholderImport(code, declaration.start! + offset);
      edits.push(getTextEdit(code, edited));
      offset += edited.length - code.length;
      code = edited;
    }
  }

  if (transformedIcons.length === 0) {
    return edits;
  }

  const firstImport = getImportDeclarations(parseTransformInput(code)!)[0];
  const useSemicolon = !firstImport || getText(code, firstImport).endsWith(";");

  for (const importStmt of libraryConfig.import.split("\n")) {
    const importMatch = importStmt.match(/import\s+{([^}]+)}\s+from\s+['"]([^'"]+)['"]/);

    if (!importMatch) continue;

    const [, importedNames, modulePath] = importMatch;
    const namedImports = importedNames
      .split(",")
      .map((name) => name.trim())
      .flatMap((name) => (name === "ICON" ? transformedIcons : [name]));

    let text = `import { ${namedImports.join(", ")} } from "${modulePath}";`;
    if (!useSemicolon && !namedImports.some((name) => name.startsWith("{"))) {
      text = text.replace(";", "");
    }

    const edit = getImportDeclarationInsertion(code, text);
    edits.push(edit);
    code = applyEdits(code, [edit]);
  }

  return edits;
}

function applyEditsInTurn(code: string, edits: TextEdit[]) {
  return edits.reduce((text, edit) => applyEdits(text, [edit]), code);
}

function getImportDeclarations(file: t.File) {
  return file.program.body.filter(
    (statement): statement is t.ImportDeclaration => statement.type === "ImportDeclaration",
  );
}

function removeIconPlaceholderImport(code: string, start: number) {
  const statements = getStatementsWithComments(code, parseTransformInput(code)!.program);
  const index = statements.findIndex(({ node }) => node?.start === start);
  const declaration = statements[index].node as t.ImportDeclaration;
  const names = getNamedImportNames(code, declaration);
  const placeholderIndex = names.indexOf("IconPlaceholder");

  if (placeholderIndex !== -1 && names.length > 1) {
    return removeNamedImport(code, declaration, placeholderIndex);
  }

  if (placeholderIndex !== -1 || names.length === 0) {
    return removeStatement(code, statements, index);
  }

  return code;
}
