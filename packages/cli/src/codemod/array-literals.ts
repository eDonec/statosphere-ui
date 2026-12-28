import CodeBlockWriter from "code-block-writer";
import {
  type CommaSeparatedList,
  getListChildren,
  insertIntoCommaSeparatedNodes,
  isItem,
  removeCommaSeparatedChild,
  verifyIndex,
  verifyRemoval,
} from "./comma-lists.ts";
import { getIndentationLevel } from "./indentation.ts";
import { findNodeAt, type ParseOptions } from "./parse.ts";
import { getJsDocStart } from "./trivia.ts";
import { types as t } from "./types.ts";

function getArrayLiteral(code: string, array: t.ArrayExpression) {
  const list: CommaSeparatedList = {
    nodeStart: array.start!,
    pos: array.start! + 1,
    closeStart: array.end! - 1,
    children: getListChildren(code, array.start! + 1, array.end! - 1, array.elements, (element, pos) =>
      getElementStartWithJsDoc(code, element, pos),
    ),
  };
  return { list, elements: list.children.filter(isItem) };
}

function getElementStartWithJsDoc(code: string, element: t.Node, pos: number) {
  switch (element.type) {
    case "ArrowFunctionExpression":
    case "FunctionExpression":
    case "ParenthesizedExpression":
      return (
        getJsDocStart(code, pos, element.end!, {
          includeTrailingComments: true,
        }) ?? element.start!
      );
    case "ClassExpression":
      return (
        getJsDocStart(code, pos, element.end!, {
          includeTrailingComments: false,
        }) ?? element.start!
      );
    default:
      return element.start!;
  }
}

export function insertElement(
  code: string,
  array: t.ArrayExpression,
  index: number,
  text: string,
  options: ParseOptions,
) {
  const { list, elements } = getArrayLiteral(code, array);
  verifyIndex(index, elements.length);
  const useNewLines =
    elements.length > 1
      ? elements.every((element, i) => i === 0 || spansLines(code, elements[i - 1].start, element.start))
      : spansLines(code, array.start!, array.end!);

  const writer = new CodeBlockWriter();
  const childIndentationLevel = getIndentationLevel(code, array.start!, options) + 1;
  if (useNewLines) {
    writer.setIndentationLevel(childIndentationLevel);
  } else {
    writer.queueIndentationLevel(childIndentationLevel);
  }
  writer.write(text);

  return insertIntoCommaSeparatedNodes(code, list, elements, index, writer.toString(), { useNewLines }, options);
}

export function addElement(code: string, array: t.ArrayExpression, text: string, options: ParseOptions) {
  return insertElement(code, array, array.elements.length, text, options);
}

export function removeElement(code: string, array: t.ArrayExpression, index: number, options: ParseOptions) {
  const { list, elements } = getArrayLiteral(code, array);
  const result = removeCommaSeparatedChild(code, list, elements[index], options);

  verifyRemoval(array.elements, index, findNodeAt(result, array.start!, t.isArrayExpression, options)?.elements);
  return result;
}

function spansLines(code: string, start: number, end: number) {
  return code.slice(start, end).includes("\n");
}
