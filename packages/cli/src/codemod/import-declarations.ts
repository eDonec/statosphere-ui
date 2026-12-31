import { applyEdits, type TextEdit } from "./edits.ts";
import { getDescendants, isCallExpression, parseMaskingLines, parseTransformInput } from "./parse.ts";
import { getSetLiteralValueEdit } from "./string-literals.ts";
import type { types as t } from "./types.ts";

export function getImportDeclarationSources(code: string): t.StringLiteral[] {
  const file = parseTransformInput(code) ?? parseMaskingLines(code)?.file;
  return (file?.program.body ?? []).flatMap((statement) =>
    statement.type === "ImportDeclaration" ? [statement.source] : [],
  );
}

function getOtherSources(code: string): t.StringLiteral[] {
  const file = parseTransformInput(code) ?? parseMaskingLines(code)?.file;
  if (!file) {
    return [];
  }
  const exported = file.program.body.flatMap((statement) =>
    (statement.type === "ExportNamedDeclaration" || statement.type === "ExportAllDeclaration") && statement.source
      ? [statement.source]
      : [],
  );
  const dynamic = getDescendants(file, isCallExpression).flatMap(({ callee, arguments: [argument] }) =>
    callee.type === "Import" && argument?.type === "StringLiteral" ? [argument] : [],
  );
  return [...exported, ...dynamic];
}

export async function rewriteImportDeclarationSources(
  code: string,
  rewrite: (moduleSpecifier: string) => Promise<string | undefined>,
  isAlsoRewrittenElsewhere: (moduleSpecifier: string) => boolean = () => false,
) {
  const edits: TextEdit[] = [];
  const others = getOtherSources(code).filter(({ value }) => isAlsoRewrittenElsewhere(value));
  for (const source of [...getImportDeclarationSources(code), ...others]) {
    const value = await rewrite(source.value);
    if (value !== undefined) {
      edits.push(getSetLiteralValueEdit(code, source, value));
    }
  }

  if (edits.length === 0) {
    return code;
  }

  return applyEdits(code, edits).replace(/^﻿/, "");
}
