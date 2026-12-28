import { applyEdits, type TextEdit } from "../codemod/edits.ts";
import { getNamedImportNames, removeNamedImport } from "../codemod/named-imports.ts";
import { getDescendants, getText, parseModule } from "../codemod/parse.ts";
import { getImportDeclarationInsertion, getStatementsWithComments, removeStatement } from "../codemod/statements.ts";
import { types as t } from "../codemod/types.ts";
import { type ParsedUsage, parseImportTemplate } from "./templates.ts";

export interface SkippedIcon {
  icon: string;
  reason: string;
}

interface Library {
  title: string;
  import: string;
}

interface Migration {
  from: Library;
  to: Library;
  module: string;
  sourceUsage: ParsedUsage;
  targetUsage: ParsedUsage;
  find: (name: string) => string | undefined;
}

export function migrateIconUsage(input: string, migration: Migration): { code: string; skipped: SkippedIcon[] } {
  const { from, to, module, sourceUsage, targetUsage, find } = migration;
  const skipped: SkippedIcon[] = [];
  const migrated: string[] = [];
  let code = input;

  for (const { name, local } of findIcons(parseModule(code), code, module)) {
    const target = find(name);
    if (!target) {
      skipped.push({ icon: name, reason: `no ${to.title} equivalent found` });
      continue;
    }
    const usages = findUsages(parseModule(code), code, local, sourceUsage);
    if (usages.complex) {
      skipped.push({ icon: name, reason: "unsupported usage (e.g. referenced outside JSX)" });
      continue;
    }
    if (targetUsage.componentName !== "ICON" && (usages.references > 0 || usages.paired > 0)) {
      skipped.push({ icon: name, reason: `cannot be wrapped in <${targetUsage.componentName} />` });
      continue;
    }
    code = removeImportedName(code, module, name, local);
    code = rewriteUsages(code, local, target, sourceUsage, targetUsage);
    if (!migrated.includes(target)) {
      migrated.push(target);
    }
  }

  if (migrated.length === 0) {
    return { code, skipped };
  }
  if (sourceUsage.componentName !== "ICON") {
    code = removeUnusedWrapper(code, from.import, sourceUsage.componentName);
  }
  for (const { moduleSpecifier, namedImports } of parseImportTemplate(to.import)) {
    const names = namedImports.flatMap((name) => (name === "ICON" ? migrated : [name]));
    const file = parseModule(code);
    const isImported =
      !namedImports.includes("ICON") &&
      getImports(file).some(
        (declaration) =>
          declaration.source.value === moduleSpecifier &&
          getNamedImportNames(code, declaration).some((name) => names.includes(name)),
      );
    if (!isImported) {
      const text = `import { ${names.join(", ")} } from "${moduleSpecifier}";`;
      code = applyEdits(code, [getImportDeclarationInsertion(code, text)]);
    }
  }
  return { code, skipped };
}

function getImports(file: t.File) {
  return file.program.body.filter((statement) => statement.type === "ImportDeclaration");
}

function getSpecifiers(declaration: t.ImportDeclaration) {
  return declaration.specifiers.filter((specifier) => specifier.type === "ImportSpecifier");
}

function findIcons(file: t.File, code: string, module: string) {
  return getImports(file)
    .filter(({ source, importKind }) => source.value === module && importKind !== "type")
    .flatMap(getSpecifiers)
    .filter(({ importKind }) => importKind !== "type")
    .map(({ imported, local }) => ({ name: getText(code, imported), local: local.name }));
}

function removeImportedName(code: string, module: string, name: string, local?: string) {
  const file = parseModule(code);
  for (const declaration of getImports(file)) {
    if (declaration.source.value !== module || declaration.importKind === "type") {
      continue;
    }
    const specifiers = getSpecifiers(declaration);
    const index = specifiers.findIndex(
      (specifier) => getText(code, specifier.imported) === name && (!local || specifier.local.name === local),
    );
    if (index === -1) {
      continue;
    }
    if (specifiers.length > 1) {
      return removeNamedImport(code, declaration, index);
    }
    const kept = declaration.specifiers.find((specifier) => specifier.type !== "ImportSpecifier");
    if (kept) {
      const text = `import ${getText(code, kept)} from `;
      return applyEdits(code, [{ start: declaration.start!, end: declaration.source.start!, text }]);
    }
    const statements = getStatementsWithComments(code, file.program);
    return removeStatement(
      code,
      statements,
      statements.findIndex(({ node }) => node === declaration),
    );
  }
  return code;
}

type Visit = (node: t.Node, parents: t.Node[]) => void;

function walk(node: t.Node, visit: Visit, parents: t.Node[] = []) {
  visit(node, parents);
  const inside = [node, ...parents];
  for (const key of t.VISITOR_KEYS[node.type]) {
    const value = (node as unknown as Record<string, unknown>)[key];
    for (const child of Array.isArray(value) ? value : [value]) {
      if (t.isNode(child)) {
        walk(child, visit, inside);
      }
    }
  }
}

function forEachReference(file: t.File, name: string, visit: Visit) {
  walk(file.program, (node, parents) => {
    const isName = (node.type === "Identifier" || node.type === "JSXIdentifier") && node.name === name;
    if (isName && !parents.some(({ type }) => type === "ImportDeclaration") && parents[0].type !== "ImportSpecifier") {
      visit(node, parents);
    }
  });
}

const isAttributeValue = ([container, attribute]: t.Node[]) =>
  container?.type === "JSXExpressionContainer" && attribute?.type === "JSXAttribute";

function findUsages(file: t.File, code: string, local: string, { componentName, iconAttribute }: ParsedUsage) {
  const usages = { paired: 0, references: 0, complex: false };
  forEachReference(file, local, (_, parents) => {
    const [parent, attribute] = parents;
    if (componentName !== "ICON") {
      const element = parents.find((node) => node.type === "JSXOpeningElement");
      usages.complex ||= !(
        isAttributeValue(parents) &&
        getText(code, (attribute as t.JSXAttribute).name) === iconAttribute &&
        element?.selfClosing &&
        getText(code, element.name) === componentName
      );
    } else if (parent.type === "JSXOpeningElement") {
      usages.paired += parent.selfClosing ? 0 : 1;
    } else if (isAttributeValue(parents)) {
      usages.references++;
    } else if (parent.type !== "JSXClosingElement") {
      usages.complex = true;
    }
  });
  return usages;
}

function rewriteUsages(code: string, local: string, target: string, source: ParsedUsage, usage: ParsedUsage) {
  const file = parseModule(code);
  const edits: TextEdit[] = [];
  const replace = (node: t.Node, text: string) => edits.push({ start: node.start!, end: node.end!, text });

  if (source.componentName !== "ICON") {
    for (const element of getDescendants(file, t.isJSXOpeningElement)) {
      if (element.selfClosing && getText(code, element.name) === source.componentName) {
        const icon = element.attributes.find(
          (attribute) =>
            attribute.type === "JSXAttribute" && getText(code, attribute.name) === source.iconAttribute,
        ) as t.JSXAttribute | undefined;
        if (icon?.value && getText(code, icon.value) === `{${local}}`) {
          replace(element, renderElement(code, element, target, source, usage));
        }
      }
    }
    return applyEdits(code, edits);
  }

  forEachReference(file, local, (node, parents) => {
    const [parent] = parents;
    if (parent.type === "JSXOpeningElement" && parent.selfClosing) {
      edits.push(...getElementEdits(code, parent, target, source, usage));
    } else if (parent.type === "JSXOpeningElement") {
      replace(node, target);
      edits.push(...getAttributeEdits(code, parent, source, usage));
    } else {
      replace(node, target);
    }
  });
  return applyEdits(code, edits);
}

const isPlain = ({ componentName, attributes }: ParsedUsage) =>
  componentName === "ICON" && Object.keys(attributes).length === 0;

function getElementEdits(
  code: string,
  element: t.JSXOpeningElement,
  target: string,
  source: ParsedUsage,
  usage: ParsedUsage,
): TextEdit[] {
  return isPlain(source) && isPlain(usage)
    ? [{ start: element.name.start!, end: element.name.end!, text: target }]
    : [{ start: element.start!, end: element.end!, text: renderElement(code, element, target, source, usage) }];
}

const getAttributeText = (code: string, { value }: t.JSXAttribute) => (value ? getText(code, value) : "");

function getAttributeNames(code: string, element: t.JSXOpeningElement) {
  return new Set(
    element.attributes.flatMap((attribute) =>
      attribute.type === "JSXAttribute" ? [getText(code, attribute.name)] : [],
    ),
  );
}

function renderElement(
  code: string,
  element: t.JSXOpeningElement,
  target: string,
  source: ParsedUsage,
  { componentName, iconAttribute, attributes }: ParsedUsage,
) {
  const own = element.attributes
    .filter((attribute) => {
      if (attribute.type !== "JSXAttribute") {
        return true;
      }
      const name = getText(code, attribute.name);
      return name !== source.iconAttribute && source.attributes[name] !== getAttributeText(code, attribute);
    })
    .map((attribute) => getText(code, attribute));
  const names = getAttributeNames(code, element);
  const defaults = Object.entries(attributes)
    .filter(([name]) => !names.has(name))
    .map(([name, value]) => `${name}=${value}`);
  const start = componentName === "ICON" ? [target] : [componentName, `${iconAttribute}={${target}}`];
  return `<${[...start, ...defaults, ...own].join(" ")} />`;
}

function getAttributeEdits(code: string, element: t.JSXOpeningElement, source: ParsedUsage, usage: ParsedUsage) {
  const edits: TextEdit[] = [];
  const names = getAttributeNames(code, element);
  element.attributes.forEach((attribute, index) => {
    if (attribute.type !== "JSXAttribute") {
      return;
    }
    const name = getText(code, attribute.name);
    if (source.attributes[name] !== undefined && source.attributes[name] === getAttributeText(code, attribute)) {
      const previous = element.attributes[index - 1] ?? element.name;
      edits.push({ start: previous.end!, end: attribute.end!, text: "" });
      names.delete(name);
    }
  });
  const added = Object.entries(usage.attributes).filter(([name]) => !names.has(name));
  if (added.length > 0) {
    const end = (element.attributes.at(-1) ?? element.name).end!;
    edits.push({ start: end, end, text: added.map(([name, value]) => ` ${name}=${value}`).join("") });
  }
  return edits;
}

function removeUnusedWrapper(code: string, template: string, wrapper: string) {
  const isUsed = getDescendants(parseModule(code), t.isJSXOpeningElement).some(
    ({ name }) => getText(code, name) === wrapper,
  );
  return isUsed
    ? code
    : parseImportTemplate(template)
        .filter(({ namedImports }) => !namedImports.includes("ICON"))
        .reduce((text, { moduleSpecifier }) => removeImportedName(text, moduleSpecifier, wrapper), code);
}
