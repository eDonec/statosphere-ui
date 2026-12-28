import { applyManipulation } from "./edits.ts";
import { getNonWhitespaceStart, skipTrivia } from "./trivia.ts";
import type { types as t } from "./types.ts";

export function setInitializer(code: string, declaration: t.VariableDeclarator, initializer: string) {
  const nameEnd = declaration.id.end!;

  let removalStart = getNonWhitespaceStart(
    code,
    { pos: nameEnd, start: skipTrivia(code, nameEnd) },
    { end: nameEnd, isComment: false },
  );
  while (code[removalStart - 1] === " " || code[removalStart - 1] === "\t") {
    removalStart--;
  }

  return applyManipulation(code, [
    { start: removalStart, end: declaration.init!.end!, text: "" },
    { start: nameEnd, end: nameEnd, text: ` = ${initializer}` },
  ]);
}
