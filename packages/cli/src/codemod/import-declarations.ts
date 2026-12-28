import { applyEdits, type TextEdit } from "./edits.ts";
import { parseMaskingLines, parseTransformInput } from "./parse.ts";
import { getSetLiteralValueEdit } from "./string-literals.ts";
import type { types as t } from "./types.ts";

export function getImportDeclarationSources(code: string): t.StringLiteral[] {
  const file = parseTransformInput(code) ?? parseMaskingLines(code)?.file;
  return (file?.program.body ?? []).flatMap((statement) =>
    statement.type === "ImportDeclaration" ? [statement.source] : [],
  );
}

export async function rewriteImportDeclarationSources(
  code: string,
  rewrite: (moduleSpecifier: string) => Promise<string | undefined>,
) {
  const edits: TextEdit[] = [];
  for (const source of getImportDeclarationSources(code)) {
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
