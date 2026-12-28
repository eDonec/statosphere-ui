import {
  type CommaSeparatedList,
  getListChildren,
  insertIntoCommaSeparatedNodes,
  isItem,
  removeCommaSeparatedChild,
} from "./comma-lists.ts";
import { applyManipulation } from "./edits.ts";
import { getText } from "./parse.ts";
import { skipTrivia } from "./trivia.ts";
import type { types as t } from "./types.ts";

export function getNamedImportNames(code: string, declaration: t.ImportDeclaration) {
  return getNamedImports(declaration).map(({ imported }) =>
    imported.type === "StringLiteral" ? imported.value : getText(code, imported),
  );
}

export function addNamedImport(code: string, declaration: t.ImportDeclaration, name: string) {
  const namedImports = getNamedImports(declaration);
  if (namedImports.length > 0) {
    const list = getNamedImportsList(code, declaration, namedImports);
    return insertIntoCommaSeparatedNodes(
      code,
      list,
      list.children.filter(isItem),
      namedImports.length,
      name,
      { surroundWithSpaces: true },
      {},
    );
  }

  if (declaration.specifiers.some((specifier) => specifier.type === "ImportNamespaceSpecifier")) {
    throw new Error("Cannot add a named import to an import declaration that has a namespace import.");
  }

  const namedImportsText = `{ ${name} }`;

  const openBrace = findOpenBrace(code, declaration);
  if (openBrace !== undefined) {
    return applyManipulation(code, [
      {
        start: openBrace,
        end: skipTrivia(code, openBrace + 1) + 1,
        text: namedImportsText,
      },
    ]);
  }

  const defaultImport = declaration.specifiers.find((specifier) => specifier.type === "ImportDefaultSpecifier");
  if (defaultImport) {
    return applyManipulation(code, [
      {
        start: defaultImport.end!,
        end: defaultImport.end!,
        text: `, ${namedImportsText}`,
      },
    ]);
  }

  const importKeywordEnd = declaration.start! + "import".length;
  return applyManipulation(code, [
    {
      start: importKeywordEnd,
      end: importKeywordEnd,
      text: ` ${namedImportsText} from`,
    },
  ]);
}

export function removeNamedImport(code: string, declaration: t.ImportDeclaration, index: number) {
  const list = getNamedImportsList(code, declaration, getNamedImports(declaration));
  return removeCommaSeparatedChild(code, list, list.children.filter(isItem)[index], {});
}

function getNamedImports(declaration: t.ImportDeclaration) {
  return declaration.specifiers.filter(
    (specifier): specifier is t.ImportSpecifier => specifier.type === "ImportSpecifier",
  );
}

function getNamedImportsList(
  code: string,
  declaration: t.ImportDeclaration,
  namedImports: t.ImportSpecifier[],
): CommaSeparatedList {
  const openBrace = findOpenBrace(code, declaration)!;
  let closeBrace = skipTrivia(code, namedImports[namedImports.length - 1].end!);
  if (code[closeBrace] === ",") {
    closeBrace = skipTrivia(code, closeBrace + 1);
  }

  return {
    nodeStart: openBrace,
    pos: openBrace + 1,
    closeStart: closeBrace,
    children: getListChildren(code, openBrace + 1, closeBrace, namedImports),
  };
}

function findOpenBrace(code: string, declaration: t.ImportDeclaration) {
  let pos = declaration.start! + "import".length;
  const sourceStart = declaration.source.start!;

  while (pos < sourceStart) {
    pos = skipTrivia(code, pos);
    if (code[pos] === "{") {
      return pos;
    }
    pos++;
  }

  return undefined;
}
