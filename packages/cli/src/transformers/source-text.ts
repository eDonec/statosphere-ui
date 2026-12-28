import { getLineEnd, isLineBreak, skipTrivia } from "../codemod/trivia.ts";

export function stripByteOrderMark(source: string) {
  return source.charCodeAt(0) === 0xfeff ? source.slice(1) : source;
}

export function getTextFromFirstToken(code: string) {
  let pos = code.startsWith("#!") ? getLineEnd(code, 0) : 0;
  for (;;) {
    pos = skipTrivia(code, pos);
    if (!isConflictMarker(code, pos)) {
      return code.slice(pos);
    }
    pos = skipConflictMarker(code, pos);
  }
}

function isConflictMarker(code: string, pos: number) {
  const char = code[pos];
  return (
    "<=|>".includes(char) &&
    (pos === 0 || isLineBreak(code[pos - 1])) &&
    pos + 7 < code.length &&
    code.startsWith(char.repeat(7), pos) &&
    (char === "=" || code[pos + 7] === " ")
  );
}

function skipConflictMarker(code: string, pos: number) {
  const char = code[pos];
  if (char === "<" || char === ">") {
    while (pos < code.length && !isLineBreak(code[pos])) {
      pos++;
    }
    return pos;
  }

  while (
    pos < code.length &&
    !((code[pos] === "=" || code[pos] === ">") && code[pos] !== char && isConflictMarker(code, pos))
  ) {
    pos++;
  }
  return pos;
}

export function transformSourceText(source: string, transform: (code: string) => string) {
  return getTextFromFirstToken(transform(stripByteOrderMark(source)));
}
