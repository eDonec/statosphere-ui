import { twMerge } from "cn";
import { applyEdits, type TextEdit } from "../../src/codemod/edits.ts";
import { getDescendants, isCallExpression, parseModule } from "../../src/codemod/parse.ts";
import { getSetLiteralValueEdit, type Literal } from "../../src/codemod/string-literals.ts";
import { types as t } from "../../src/codemod/types.ts";
import type { StyleMap } from "../../src/styles/create-style-map.ts";

const NAME = /^((?:[^\s:]+:)*)(cn-[a-z0-9-]+)$/;
const KEPT_MARKER = /^cn-(?:menu-target|menu-translucent|logical-sides|rtl-flip|font-heading|check-[\w-]+)$/;
const PART =
  /^(?:before|after|file|placeholder|backdrop|marker|selection|first-line|first-letter|\*{1,2}|\[.*&[^&]*[\s_>+~:].*\])$/;

type Text = Literal | t.TemplateElement;

interface Piece {
  text: Text;
  isAlways: boolean;
}

interface ClassName {
  name: string;
  conditions: string[];
  part: string;
}

const tokensOf = (value: string) => value.split(/\s+/).filter(Boolean);

function splitClass(token: string): ClassName {
  const pieces: string[] = [];
  let depth = 0;
  let from = 0;
  for (let index = 0; index < token.length; index++) {
    if ("([".includes(token[index])) {
      depth++;
    } else if (")]".includes(token[index])) {
      depth--;
    } else if (token[index] === ":" && depth === 0) {
      pieces.push(token.slice(from, index));
      from = index + 1;
    }
  }
  const isPart = pieces.findIndex((piece) => PART.test(piece));
  return {
    name: token.slice(from),
    conditions: isPart === -1 ? pieces : pieces.slice(0, isPart),
    part: isPart === -1 ? "" : pieces.slice(isPart).join(":"),
  };
}

const MERGED_AWAY = "[line-height:inherit]";

const isLineHeight = (name: string) => name.startsWith("leading-");

function isBeaten(look: string, own: string) {
  const [a, b] = [splitClass(look), splitClass(own)];
  return (
    a.part === b.part &&
    b.conditions.every((condition) => a.conditions.includes(condition)) &&
    !isLineHeight(a.name) &&
    (a.name === b.name || twMerge(a.name, b.name) === b.name)
  );
}

const isMedia = (condition: string) =>
  /^(?:max-|min-)?(?:sm|md|lg|xl|2xl|\[.*\])$|^(?:print|motion-\w+)$/.test(condition);

function strengthen(own: string, look: string) {
  const [a, b] = [splitClass(look), splitClass(own)];
  const isWeaker =
    a.part === b.part &&
    b.conditions.length > 0 &&
    b.conditions.every(isMedia) &&
    !a.conditions.every(isMedia) &&
    !b.name.endsWith("!") &&
    twMerge(a.name, b.name) === b.name;
  return isWeaker ? [[...a.conditions, own].join(":")] : [];
}

const inOrder = (tokens: string[]) => {
  const isLate = (token: string) => isLineHeight(splitClass(token).name);
  return [...tokens.filter((token) => !isLate(token)), ...tokens.filter(isLate)];
};

export function writeLooks(code: string, styleMap: StyleMap) {
  const file = parseModule(code);
  const functions = getDescendants(file, t.isFunction);
  const texts = getDescendants(
    file,
    (node): node is Text =>
      t.isStringLiteral(node) ||
      node.type === "TemplateElement" ||
      (t.isTemplateLiteral(node) && node.expressions.length === 0),
  );
  const textOf = (text: Text) =>
    text.type === "StringLiteral"
      ? text.value
      : text.type === "TemplateElement"
        ? text.value.raw
        : (text as t.TemplateLiteral).quasis[0].value.raw;

  const looksOf = (text: Text) =>
    tokensOf(textOf(text)).flatMap((token) => {
      const [, variants, name] = NAME.exec(token) ?? [];
      return name && !KEPT_MARKER.test(name)
        ? tokensOf(styleMap[name] ?? "")
            .filter((look) => look !== MERGED_AWAY)
            .map((look) => `${variants}${look}`)
        : [];
    });
  const ownOf = (text: Text) =>
    tokensOf(textOf(text)).filter((token) => {
      const name = NAME.exec(token)?.[2];
      return !name || KEPT_MARKER.test(name);
    });

  const find = (name: string, at: t.Node) =>
    getDescendants(
      file,
      (node): node is t.VariableDeclarator =>
        node.type === "VariableDeclarator" && node.id.type === "Identifier" && node.id.name === name,
    )
      .filter((node) => functions.every((scope) => !isInside(node, scope) || isInside(at, scope)))
      .at(-1)?.init;

  function piecesOf(value: t.Node | null | undefined, isAlways: boolean, seen: t.Node[] = []): Piece[] {
    const node = unwrap(value);
    if (!node || seen.includes(node)) {
      return [];
    }
    const from = (nodes: (t.Node | null | undefined)[], always = isAlways) =>
      nodes.flatMap((one) => piecesOf(one, always, [...seen, node]));
    switch (node.type) {
      case "StringLiteral":
        return [{ text: node, isAlways }];
      case "TemplateLiteral":
        return node.expressions.length === 0
          ? [{ text: node, isAlways }]
          : [...node.quasis.map((text) => ({ text, isAlways })), ...from(node.expressions)];
      case "JSXExpressionContainer":
        return from([node.expression]);
      case "ConditionalExpression":
        return from([node.consequent, node.alternate], false);
      case "LogicalExpression":
        return from([node.left, node.right], false);
      case "ArrayExpression":
        return from(node.elements);
      case "ObjectExpression":
        return from(
          node.properties.map((property) => (t.isObjectProperty(property) ? property.value : undefined)),
          false,
        );
      case "MemberExpression":
        return from([node.object], false);
      case "Identifier":
        return from([find(node.name, node)]);
      case "CallExpression": {
        const callee = node.callee.type === "Identifier" ? node.callee.name : "";
        if (node.callee.type === "MemberExpression") {
          const { object, property } = node.callee;
          return property.type === "Identifier" && property.name === "join" ? from([object]) : [];
        }
        if (callee === "cn") {
          return from(node.arguments);
        }
        if (callee === "variants") {
          return [...from([node.arguments[0]]), ...from([node.arguments[1]], false)];
        }
        const made = callee ? find(callee, node) : undefined;
        return made ? from([made]) : [];
      }
      default:
        return [];
    }
  }

  const compositions = [
    ...getDescendants(file, isCallExpression).filter(
      ({ callee }) => callee.type === "Identifier" && (callee.name === "cn" || callee.name === "variants"),
    ),
    ...getDescendants(file, t.isJSXAttribute)
      .filter(({ name }) => name.name === "class")
      .flatMap(({ value }) => (value ? [value] : [])),
  ].map((node) => piecesOf(node, true));

  const beaten = (text: Text, look: string) => {
    if (ownOf(text).some((own) => isBeaten(look, own))) {
      return true;
    }
    const around = compositions.filter((pieces) => pieces.some((piece) => piece.text === text));
    return (
      around.length > 0 &&
      around.every((pieces) =>
        pieces.some(
          (piece) => piece.isAlways && piece.text !== text && ownOf(piece.text).some((own) => isBeaten(look, own)),
        ),
      )
    );
  };

  const written = new Map<Text, string[]>();
  for (const text of texts) {
    const names = tokensOf(textOf(text)).filter((token) => NAME.test(token));
    if (names.length > 0) {
      const looks = tokensOf(twMerge(inOrder(looksOf(text)).join(" ")));
      written.set(text, [...new Set(looks.filter((look) => !beaten(text, look)))]);
    }
  }

  for (const element of getDescendants(file, t.isJSXElement)) {
    const attribute = classOf(element);
    const children = element.children.filter((child) => child.type !== "JSXText" || child.value.trim());
    if (!attribute || !children.every((child) => t.isJSXElement(child))) {
      continue;
    }
    for (const { text } of piecesOf(attribute.value, true)) {
      const looks = written.get(text);
      if (looks) {
        written.set(
          text,
          looks.filter((look) => !isGivenByChildren(look, children)),
        );
      }
    }
  }

  function isGivenByChildren(look: string, children: t.JSXElement[]) {
    const { name, part } = splitClass(look);
    const [star, tag, ...rest] = part.split(":");
    const wanted = /^\[([a-z]+)\]$/.exec(tag ?? "")?.[1];
    if (star !== "*" || !wanted || rest.some((one) => !/^(?:first|last)$/.test(one))) {
      return false;
    }
    const meant = children.filter(({ openingElement }) => {
      const { name: own } = openingElement;
      return own.type !== "JSXIdentifier" || own.name === wanted || /^[A-Z]/.test(own.name);
    });
    return (
      meant.length > 0 &&
      meant.every((child) =>
        piecesOf(classOf(child)?.value, true).some(
          ({ text, isAlways }) => isAlways && [...(written.get(text) ?? []), ...ownOf(text)].includes(name),
        ),
      )
    );
  }

  const edits: TextEdit[] = [];
  for (const [text, looks] of written) {
    const own = ownOf(text);
    const value = [
      ...new Set([...looks, ...own, ...own.flatMap((one) => looks.flatMap((look) => strengthen(one, look)))]),
    ].join(" ");
    if (text.type === "TemplateElement") {
      const { raw } = text.value;
      const [before, after] = [/^\s*/.exec(raw)![0], /\s*$/.exec(raw)![0]];
      edits.push({ start: text.start!, end: text.end!, text: `${before}${value}${after}` });
    } else {
      edits.push(getSetLiteralValueEdit(code, text, value));
    }
  }
  return applyEdits(code, edits);
}

const isInside = (node: t.Node, container: t.Node) => container.start! <= node.start! && node.end! <= container.end!;

const classOf = ({ openingElement }: t.JSXElement) =>
  openingElement.attributes.find(
    (attribute): attribute is t.JSXAttribute => t.isJSXAttribute(attribute) && attribute.name.name === "class",
  );

function unwrap(node: t.Node | null | undefined): t.Node | null | undefined {
  return node?.type === "TSAsExpression" ||
    node?.type === "TSSatisfiesExpression" ||
    node?.type === "ArrowFunctionExpression"
    ? unwrap(node.type === "ArrowFunctionExpression" ? node.body : node.expression)
    : node;
}
