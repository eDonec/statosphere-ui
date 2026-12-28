import { twMerge } from "cn";
import { applyEdits, type TextEdit } from "../codemod/edits.ts";
import { getDescendants, isCallExpression, parseModule } from "../codemod/parse.ts";
import { getSetLiteralValueEdit, type Literal } from "../codemod/string-literals.ts";
import { types as t } from "../codemod/types.ts";
import type { StyleMap } from "./create-style-map.ts";

const ALLOWLIST = new Set([
  "cn-menu-target",
  "cn-menu-translucent",
  "cn-logical-sides",
  "cn-rtl-flip",
  "cn-font-heading",
]);

const CLASS_NAMES = new Set(["className", "class"]);
const VARIANT_FUNCTIONS = new Set(["cva", "variants"]);

type Call = t.CallExpression | t.OptionalCallExpression;

export function transformStyleMap(code: string, styleMap: StyleMap) {
  return new StyleMapTransform(code, styleMap).run();
}

class StyleMapTransform {
  private readonly file: t.File;
  private readonly matched = new Set<string>();
  private readonly values = new Map<t.Node, string>();
  private readonly dropped = new Map<Call, Set<t.Node>>();
  private readonly added = new Map<Call, string>();
  private readonly quasis = new Map<t.TemplateElement, string>();
  private readonly code: string;
  private readonly styleMap: StyleMap;

  constructor(code: string, styleMap: StyleMap) {
    this.code = code;
    this.styleMap = styleMap;
    this.file = parseModule(code);
  }

  run() {
    const calls = getDescendants(this.file, isCallExpression);
    const properties = getDescendants(this.file, t.isObjectProperty);

    for (const call of calls) {
      if (isCallTo(call, VARIANT_FUNCTIONS)) {
        this.applyToVariants(call);
      }
    }
    for (const attribute of getDescendants(this.file, t.isJSXAttribute)) {
      if (attribute.name.type === "JSXIdentifier" && CLASS_NAMES.has(attribute.name.name)) {
        this.applyToAttribute(attribute);
      }
    }
    for (const property of properties) {
      if (isClassProperty(property) && isCnCall(property.value)) {
        this.applyToCnCall(property.value);
      }
    }
    for (const call of calls) {
      if (isCallTo(call, new Set(["mergeProps"]))) {
        for (const argument of call.arguments.map(unwrap)) {
          const property = t.isObjectExpression(argument) ? argument.properties.find(isClassProperty) : undefined;
          if (property && isCnCall(property.value)) {
            this.applyToCnCall(property.value, true);
          }
        }
      }
    }
    for (const literal of getDescendants(
      this.file,
      isLiteral,
    )) {
      this.applyToLiteral(literal);
    }
    for (const template of getDescendants(this.file, t.isTemplateLiteral)) {
      if (template.expressions.length > 0) {
        for (const quasi of template.quasis) {
          this.applyToQuasi(quasi);
        }
      }
    }

    return this.render(this.file.program, 0, this.code.length);
  }

  private value(literal: Literal) {
    return this.values.get(literal) ?? getValue(literal);
  }

  private setValue(literal: Literal, value: string) {
    if (value !== this.value(literal)) {
      this.values.set(literal, value);
    }
  }

  private styles(names: string[]) {
    return names.flatMap((name) => (!ALLOWLIST.has(name) && this.styleMap[name]) || []).join(" ");
  }

  private applyToVariants(call: Call) {
    const [base, config] = call.arguments.map(unwrap);
    if (t.isStringLiteral(base)) {
      this.applyToVariantString(base);
    }
    const variants = getObject(config, "variants");
    for (const group of variants?.properties ?? []) {
      const looks = t.isObjectProperty(group) ? unwrap(group.value) : undefined;
      for (const look of t.isObjectExpression(looks) ? looks.properties : []) {
        const value = t.isObjectProperty(look) ? unwrap(look.value) : undefined;
        if (t.isStringLiteral(value)) {
          this.applyToVariantString(value);
        }
      }
    }
  }

  private applyToVariantString(literal: t.StringLiteral) {
    const value = this.value(literal);
    const names = findNames(value);
    if (names.length === 0) {
      return;
    }
    const unmatched = names.filter((name) => !this.matched.has(name));
    const styles = this.styles(unmatched);
    this.setValue(literal, removeNames(styles ? twMerge(styles, value) : value));
    if (styles) {
      for (const name of unmatched) {
        this.matched.add(name);
      }
    }
  }

  private applyToAttribute({ value }: t.JSXAttribute) {
    const expression = value?.type === "JSXExpressionContainer" ? unwrap(value.expression) : value;
    if (!expression) {
      return;
    }
    if (isLiteral(expression)) {
      const current = this.value(expression);
      const names = findNames(current);
      if (names.length > 0) {
        const styles = this.styles(names.filter((name) => !this.matched.has(name)));
        this.setValue(expression, removeNames(styles ? twMerge(styles, current) : current));
      }
      return;
    }
    if (isCnCall(expression)) {
      this.applyToCnCall(expression);
      return;
    }
    for (const call of getDescendants(expression, isCallExpression)) {
      if (isCnCall(call)) {
        this.applyToCnCall(call);
      }
    }
  }

  private applyToCnCall(call: Call, markMatches = false) {
    const literals = call.arguments.map((argument): t.Node => unwrap(argument)).filter(isLiteral);
    const names = literals.flatMap((literal) => findNames(this.value(literal)));
    if (names.length === 0) {
      return;
    }
    const unmatched = names.filter((name) => !this.matched.has(name));
    const styles = this.styles(unmatched);
    const first: t.Node = unwrap(call.arguments[0]);

    for (const literal of literals) {
      const value = this.value(literal);
      this.setValue(literal, removeNames(styles && literal === first ? twMerge(styles, value) : value));
    }
    if (styles && !isLiteral(first)) {
      this.added.set(call, styles);
    }
    const empty = literals.filter((literal) => this.value(literal).trim() === "");
    if (empty.length > 0) {
      this.dropped.set(call, new Set(empty));
    }
    if (styles && markMatches) {
      for (const name of unmatched) {
        this.matched.add(name);
      }
    }
  }

  private applyToLiteral(literal: Literal) {
    const value = this.value(literal);
    const names = findNames(value);
    if (names.length > 0 && names.some((name) => this.styleMap[name])) {
      this.setValue(literal, removeNames(twMerge(this.styles(names), value)));
    }
  }

  private applyToQuasi(quasi: t.TemplateElement) {
    const { raw } = quasi.value;
    if (findNames(raw).some((name) => this.styleMap[name])) {
      this.quasis.set(
        quasi,
        raw.replace(NAME, (name) => (ALLOWLIST.has(name) ? name : (this.styleMap[name] ?? ""))),
      );
    }
  }

  private render(root: t.Node, start: number, end: number): string {
    const edits: TextEdit[] = [];
    const visit = (node: t.Node) => {
      if (isCallExpression(node) && (this.added.has(node) || this.dropped.has(node))) {
        edits.push({ start: node.start!, end: node.end!, text: this.renderCall(node) });
        return;
      }
      if (isLiteral(node)) {
        const value = this.values.get(node);
        if (value !== undefined) {
          edits.push(getSetLiteralValueEdit(this.code, node, value));
        }
        return;
      }
      if (node.type === "TemplateElement") {
        const text = this.quasis.get(node);
        if (text !== undefined) {
          edits.push({ start: node.start!, end: node.end!, text });
        }
        return;
      }
      for (const key of t.VISITOR_KEYS[node.type]) {
        const value = (node as unknown as Record<string, unknown>)[key];
        for (const child of Array.isArray(value) ? value : [value]) {
          if (t.isNode(child)) {
            visit(child);
          }
        }
      }
    };
    visit(root);
    return applyEdits(
      this.code.slice(start, end),
      edits.map((edit) => ({ ...edit, start: edit.start - start, end: edit.end - start })),
    );
  }

  private renderCall(call: Call): string {
    const added = this.added.get(call);
    const dropped = this.dropped.get(call);
    const texts = call.arguments
      .filter((argument) => !dropped?.has(unwrap(argument)))
      .map((argument) => {
        const literal: t.Node = unwrap(argument);
        return added && isLiteral(literal)
          ? JSON.stringify(this.value(literal))
          : this.render(argument, argument.start!, argument.end!);
      });
    return `cn(${[...(added ? [JSON.stringify(added)] : []), ...texts].join(", ")})`;
  }
}

const NAME = /\bcn-[\w-]+\b/g;

function findNames(value: string) {
  return Array.from(value.matchAll(NAME), ([name]) => name);
}

function removeNames(value: string) {
  return value
    .replace(NAME, (name) => (ALLOWLIST.has(name) ? name : ""))
    .replace(/\s+/g, " ")
    .trim();
}

function unwrap<T extends t.Node | null | undefined>(node: T): T {
  let current: t.Node | null | undefined = node;
  while (
    current?.type === "ParenthesizedExpression" ||
    current?.type === "TSAsExpression" ||
    current?.type === "TSSatisfiesExpression"
  ) {
    current = current.expression;
  }
  return current as T;
}

function isLiteral(node: t.Node | null | undefined): node is t.StringLiteral | t.TemplateLiteral {
  return t.isStringLiteral(node) || (t.isTemplateLiteral(node) && node.expressions.length === 0);
}

function getValue(literal: Literal) {
  return literal.type === "TemplateLiteral" ? literal.quasis[0].value.raw : literal.value;
}

function isCallTo(call: Call, names: Set<string>) {
  return call.callee.type === "Identifier" && names.has(call.callee.name);
}

function isCnCall(node: t.Node | null | undefined): node is Call {
  return Boolean(node && isCallExpression(node) && isCallTo(node, new Set(["cn"])));
}

function isClassProperty(node: t.Node): node is t.ObjectProperty {
  return t.isObjectProperty(node) && node.key.type === "Identifier" && CLASS_NAMES.has(node.key.name);
}

function getObject(node: t.Node | undefined, name: string) {
  const property = t.isObjectExpression(node)
    ? node.properties.find(
        (member): member is t.ObjectProperty =>
          t.isObjectProperty(member) && member.key.type === "Identifier" && member.key.name === name,
      )
    : undefined;
  const value = unwrap(property?.value);
  return t.isObjectExpression(value) ? value : undefined;
}
