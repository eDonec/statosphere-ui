import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { format, inspect } from "node:util";
import { parseSync } from "oxc-parser";

export interface Case {
  name: string;
  skipped: boolean;
}

export interface Collected {
  cases: Case[];
  unreached: string[];
}

export type Alias = (specifier: string, from: string) => string | undefined;

type Node = { type: string; start: number; end: number; [key: string]: any };
type Value = unknown;

class Unknown {
  readonly text: string;
  constructor(text: string) {
    this.text = text;
  }
  toString() {
    return `\${${this.text}}`;
  }
}

class Closure {
  readonly node: Node;
  readonly scope: Scope;
  constructor(node: Node, scope: Scope) {
    this.node = node;
    this.scope = scope;
  }
  [inspect.custom](): string {
    return `[Function ${this.node.id?.name ?? "(anonymous)"}]`;
  }
}

class Returned {
  readonly value: Value;
  constructor(value: Value) {
    this.value = value;
  }
}

type RunnerKind = "describe" | "it" | "each" | "for" | "condition" | "create" | "ignored";

class Runner {
  readonly kind: RunnerKind;
  readonly options: { skipped?: boolean; target?: Runner; rows?: Value[]; spread?: boolean; name?: string; body?: Value };
  constructor(kind: RunnerKind, options: Runner["options"] = {}) {
    this.kind = kind;
    this.options = options;
  }
}

class Module {
  readonly path: string;
  readonly source: string;
  readonly program: Node;
  readonly scope: Scope;
  readonly exports = new Map<string, () => Value>();
  readonly passedOn: string[] = [];
  constructor(path: string) {
    this.path = path;
    this.source = readFileSync(path, "utf8");
    this.program = parseSync(path, this.source).program as unknown as Node;
    this.scope = new Scope(undefined, this);
  }
}

class Scope {
  readonly names = new Map<string, { value?: Value; read?: () => Value }>();
  readonly parent: Scope | undefined;
  readonly module: Module;
  constructor(parent: Scope | undefined, module: Module) {
    this.parent = parent;
    this.module = module;
  }
  find(name: string): { value?: Value; read?: () => Value } | undefined {
    return this.names.get(name) ?? this.parent?.find(name);
  }
}

const describeNames = new Set(["describe", "suite", "context", "fdescribe", "xdescribe"]);
const caseNames = new Set(["it", "test", "fit", "xit", "xtest"]);
const safeGlobals: Record<string, Value> = {
  Object,
  Array,
  JSON,
  String,
  Number,
  Boolean,
  Math,
  Set,
  Map,
  Date,
  RegExp,
  Infinity,
  NaN,
  undefined,
};
const constructible = new Set<Value>([Date, Set, Map, Array, RegExp]);
const refused = new Set<Value>([Date.now, Math.random]);
const registration = /\b(?:it|test|suite|x?describe\w*|\w*onformance\w*)\s*[.(`<]/;
const extensions = ["", ".ts", ".tsx", ".js", ".jsx", ".mts", ".mjs", "/index.ts", "/index.tsx", "/index.js"];

function runnerNamed(name: string): Runner | undefined {
  if (describeNames.has(name)) return new Runner("describe", { skipped: name.startsWith("x") });
  if (caseNames.has(name)) return new Runner("it", { skipped: name.startsWith("x") });
  if (name === "createDescribe") return new Runner("create");
  return undefined;
}

function resolveModule(specifier: string, from: string, alias: Alias): string | undefined {
  const target = alias(specifier, from) ?? (specifier.startsWith(".") ? resolve(dirname(from), specifier) : undefined);
  if (target === undefined) return undefined;
  const bare = target.replace(/\.(?:js|jsx|mjs)$/, "");
  for (const base of [target, bare]) {
    for (const extension of extensions) {
      const path = base + extension;
      if (/\.[mc]?[jt]sx?$/.test(path) && existsSync(path) && statSync(path).isFile()) return path;
    }
  }
  return undefined;
}

function show(value: Value): string {
  if (value instanceof Unknown) return String(value);
  if (typeof value === "string") return value;
  if (value instanceof Closure) return value.node.id?.name ?? "function";
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? "Invalid Date" : value.toISOString();
  if (typeof value === "object" && value !== null) return inspect(value, { breakLength: Infinity, depth: 3 });
  return String(value);
}

const isKnown = (value: Value) => !(value instanceof Unknown);

function formatRowName(template: string, args: Value[], row: Value, index: number): string {
  const placeholders = (template.replaceAll("%%", "").match(/%[sdifjoOpc]/g) ?? []).length;
  const numbered = template.replaceAll("%#", String(index)).replaceAll("%$", String(index + 1));
  const shown = args.slice(0, placeholders).map((value) => (isKnown(value) && typeof value !== "object" ? value : show(value)));
  const filled = format(numbered.replaceAll("%p", "%s"), ...shown);
  const subject = args.length === 1 || !Array.isArray(row) ? args[0] : row;
  return filled.replace(/\$([A-Za-z_][\w.]*)/g, (whole, path: string) => {
    let value: Value = subject;
    for (const key of path.split(".")) {
      if (value instanceof Unknown) return `\${${value.text}.${path}}`;
      if (typeof value !== "object" || value === null || !(key in value)) return whole;
      value = (value as Record<string, Value>)[key];
    }
    return show(value);
  });
}

export function createCollector(alias: Alias = () => undefined) {
  const modules = new Map<string, Module>();

  function load(path: string): Module {
    const known = modules.get(path);
    if (known) return known;
    const module = new Module(path);
    modules.set(path, module);
    hoist(module);
    return module;
  }

  function hoist(module: Module) {
    const { scope } = module;

    for (const statement of module.program.body as Node[]) {
      if (statement.type === "ImportDeclaration") {
        for (const specifier of statement.specifiers as Node[]) {
          const local: string = specifier.local.name;
          const imported: string =
            specifier.type === "ImportSpecifier" ? (specifier.imported.name ?? specifier.imported.value) : specifier.type === "ImportDefaultSpecifier" ? "default" : "*";
          scope.names.set(local, { read: () => readImport(statement.source.value, imported, local, module) });
        }
        continue;
      }

      if (statement.type === "ExportAllDeclaration") {
        const target = resolveModule(statement.source.value, module.path, alias);
        if (target) module.passedOn.push(target);
        continue;
      }

      const exported = statement.type === "ExportNamedDeclaration" || statement.type === "ExportDefaultDeclaration";
      const declaration: Node | null = exported ? statement.declaration : statement;

      if (statement.type === "ExportNamedDeclaration") {
        for (const specifier of statement.specifiers as Node[]) {
          const local = specifier.local.name ?? specifier.local.value;
          const name = specifier.exported.name ?? specifier.exported.value;
          module.exports.set(name, () =>
            statement.source ? readImport(statement.source.value, local, local, module) : readName(local, scope),
          );
        }
      }
      if (declaration) declare(declaration, scope, statement.type === "ExportNamedDeclaration" ? module : undefined);
      if (statement.type === "ExportDefaultDeclaration") {
        module.exports.set("default", () =>
          declaration?.id ? readName(declaration.id.name, scope) : evaluate(declaration as Node, scope, silent),
        );
      }
    }
  }

  function declare(node: Node, scope: Scope, exporter?: Module) {
    const publish = (name: string) => exporter?.exports.set(name, () => readName(name, scope));

    if (node.type === "FunctionDeclaration" && node.id) {
      scope.names.set(node.id.name, { value: new Closure(node, scope) });
      publish(node.id.name);
    } else if (node.type === "ClassDeclaration" && node.id) {
      scope.names.set(node.id.name, { value: new Unknown(node.id.name) });
      publish(node.id.name);
    } else if (node.type === "TSEnumDeclaration") {
      const members = (node.body?.members ?? node.members ?? []) as Node[];
      const values = Object.fromEntries(
        members.map((member, index) => [
          member.id.name ?? member.id.value,
          member.initializer ? evaluate(member.initializer, scope, silent) : index,
        ]),
      );
      scope.names.set(node.id.name, { value: values });
      publish(node.id.name);
    } else if (node.type === "VariableDeclaration") {
      for (const declarator of node.declarations as Node[]) {
        for (const name of boundNames(declarator.id)) {
          const slot: { value?: Value; read?: () => Value } = {};
          slot.read = () => {
            slot.read = () => new Unknown(name);
            const value = declarator.init ? evaluate(declarator.init, scope, silent) : undefined;
            bind(declarator.id, value, scope, silent);
            const bound = scope.names.get(name);
            return bound?.read ? new Unknown(name) : bound?.value;
          };
          scope.names.set(name, slot);
          publish(name);
        }
      }
    }
  }

  function readImport(specifier: string, imported: string, local: string, from: Module): Value {
    const runner = runnerNamed(imported === "*" || imported === "default" ? local : imported);
    const target = resolveModule(specifier, from.path, alias);
    if (target === undefined) return runner ?? new Unknown(local);
    const module = load(target);
    if (imported === "*") return new Unknown(local);
    return readExport(module, imported, new Set()) ?? runner ?? new Unknown(local);
  }

  function readExport(module: Module, name: string, seen: Set<Module>): Value {
    if (seen.has(module)) return undefined;
    seen.add(module);
    const own = module.exports.get(name);
    if (own) return own();
    for (const target of module.passedOn) {
      const value = readExport(load(target), name, seen);
      if (value !== undefined) return value;
    }
    return undefined;
  }

  function readName(name: string, scope: Scope): Value {
    const slot = scope.find(name);
    if (slot) return slot.read ? slot.read() : slot.value;
    const runner = runnerNamed(name);
    if (runner) return runner;
    return Object.hasOwn(safeGlobals, name) ? safeGlobals[name] : new Unknown(name);
  }

  function boundNames(pattern: Node | null): string[] {
    if (!pattern) return [];
    if (pattern.type === "Identifier") return [pattern.name];
    if (pattern.type === "AssignmentPattern") return boundNames(pattern.left);
    if (pattern.type === "RestElement") return boundNames(pattern.argument);
    if (pattern.type === "ArrayPattern") return pattern.elements.flatMap(boundNames);
    if (pattern.type === "ObjectPattern") {
      return pattern.properties.flatMap((property: Node) =>
        boundNames(property.type === "RestElement" ? property.argument : property.value),
      );
    }
    return [];
  }

  function bind(pattern: Node | null, value: Value, scope: Scope, context: Context) {
    if (!pattern) return;
    if (pattern.type === "Identifier") {
      scope.names.set(pattern.name, { value });
    } else if (pattern.type === "AssignmentPattern") {
      bind(pattern.left, value === undefined ? evaluate(pattern.right, scope, context) : value, scope, context);
    } else if (pattern.type === "RestElement") {
      bind(pattern.argument, value, scope, context);
    } else if (pattern.type === "ArrayPattern") {
      (pattern.elements as (Node | null)[]).forEach((element, index) => {
        const rest = element?.type === "RestElement";
        const item = Array.isArray(value) ? (rest ? value.slice(index) : value[index]) : new Unknown(boundNames(element)[0] ?? "item");
        bind(element, item, scope, context);
      });
    } else if (pattern.type === "ObjectPattern") {
      const taken: string[] = [];
      for (const property of pattern.properties as Node[]) {
        if (property.type === "RestElement") {
          const rest = isRecord(value) ? Object.fromEntries(Object.entries(value).filter(([key]) => !taken.includes(key))) : new Unknown("rest");
          bind(property.argument, rest, scope, context);
          continue;
        }
        const key = keyOf(property, scope, context);
        taken.push(key);
        bind(property.value, isKnown(value) ? member(value, key, key) : new Unknown(key), scope, context);
      }
    }
  }

  const isRecord = (value: Value): value is Record<string, Value> =>
    typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype;

  function keyOf(property: Node, scope: Scope, context: Context): string {
    if (property.computed) return show(evaluate(property.key, scope, context));
    return String(property.key.name ?? property.key.value);
  }

  interface Context {
    path: string[];
    cases: Case[];
    reached: Set<string>;
    skipped: boolean;
    depth: number;
  }

  const silent: Context = { path: [], cases: [], reached: new Set(), skipped: false, depth: 0 };

  const text = (node: Node, scope: Scope) => scope.module.source.slice(node.start, node.end).replace(/\s+/g, " ").slice(0, 60);

  function member(value: Value, key: string, source: string): Value {
    if (value instanceof Unknown) return new Unknown(`${value.text}.${key}`);
    if (value instanceof Runner) return runnerMember(value, key);
    if (value instanceof Closure) return key === "name" ? (value.node.id?.name ?? new Unknown(source)) : new Unknown(source);
    if (value === undefined || value === null) return undefined;
    return (value as Record<string, Value>)[key];
  }

  function runnerMember(runner: Runner, key: string): Value {
    if (key === "skip" || key === "todo") return new Runner(runner.kind, { ...runner.options, skipped: true });
    if (["only", "concurrent", "sequential", "serial", "parallel", "shuffle", "fails", "failing", "fixme"].includes(key)) {
      return key === "fixme" ? new Runner(runner.kind, { ...runner.options, skipped: true }) : runner;
    }
    if (key === "describe") return new Runner("describe");
    if (key === "each") return new Runner("each", { target: runner, spread: true });
    if (key === "for") return new Runner("each", { target: runner, spread: false });
    if (key === "skipIf" || key === "runIf" || key === "extend") return new Runner("condition", { target: runner });
    return new Runner("ignored");
  }

  function callClosure(closure: Closure, args: Value[], context: Context): Value {
    if (context.depth > 60) return new Unknown("too deep");
    const { node } = closure;
    const scope = new Scope(closure.scope, closure.scope.module);
    const inner = { ...context, depth: context.depth + 1 };
    (node.params as Node[]).forEach((raw, index) => {
      const pattern = raw.type === "TSParameterProperty" ? raw.parameter : raw;
      if (pattern.type === "RestElement") {
        bind(pattern.argument, args.slice(index), scope, inner);
        return;
      }
      const fallback = boundNames(pattern)[0];
      const given = index < args.length ? args[index] : undefined;
      bind(pattern, given === undefined && pattern.type === "Identifier" && fallback === undefined ? undefined : given, scope, inner);
    });
    if (node.body.type !== "BlockStatement") return evaluate(node.body, scope, inner);
    const result = run(node.body.body, scope, inner);
    return result instanceof Returned ? result.value : undefined;
  }

  function register(runner: Runner, args: Value[], node: Node, scope: Scope, context: Context, rowName?: (name: string) => string) {
    const given = args[0];
    const named = typeof given === "string" || typeof given === "number" || given instanceof Unknown || (given instanceof Closure && args.length > 1);
    const label = named ? show(given) : "";
    const name = (rowName ? rowName(label) : label).replace(/\s+/g, " ").trim();
    const body = args.find((arg): arg is Closure => arg instanceof Closure && arg !== given) ?? (named ? undefined : given);
    const skipped = context.skipped || runner.options.skipped === true;

    if (runner.kind === "it") {
      if (!named) return;
      if (given instanceof Unknown && !(body instanceof Closure)) return;
      context.reached.add(`${scope.module.path}:${node.start}`);
      context.cases.push({ name: [...context.path, name].join(" > "), skipped });
      return;
    }
    if (!(body instanceof Closure)) return;
    callClosure(body, [], { ...context, path: name ? [...context.path, name] : context.path, skipped });
  }

  function call(callee: Value, args: Value[], node: Node, scope: Scope, context: Context): Value {
    if (callee instanceof Runner) return callRunner(callee, args, node, scope, context);
    if (callee instanceof Closure) return callClosure(callee, args, context);

    const asFunction = (value: Value) =>
      value instanceof Closure ? (...given: Value[]) => callClosure(value, given, context) : value;

    if (typeof callee === "function" && !refused.has(callee)) {
      if (args.some((arg) => arg instanceof Unknown)) return new Unknown(text(node, scope));
      try {
        return callee(...args.map(asFunction));
      } catch {
        return new Unknown(text(node, scope));
      }
    }

    for (const arg of args) {
      if (arg instanceof Closure && registration.test(arg.scope.module.source.slice(arg.node.start, arg.node.end))) {
        callClosure(arg, (arg.node.params as Node[]).map((param) => new Unknown(boundNames(param)[0] ?? "value")), context);
      }
    }
    return new Unknown(text(node, scope));
  }

  function callRunner(runner: Runner, args: Value[], node: Node, scope: Scope, context: Context): Value {
    const { target, rows, spread, name, body } = runner.options;

    if (runner.kind === "condition") return target;
    if (runner.kind === "create") return new Runner("for", { name: show(args[0]), body: args[1] });
    if (runner.kind === "for") {
      if (body instanceof Closure) {
        const path = [...context.path, name ?? ""];
        callClosure(body, args, { ...context, path, skipped: context.skipped || runner.options.skipped === true });
      }
      return undefined;
    }
    if (runner.kind === "each" && target) {
      if (rows === undefined) {
        const table = args[0];
        return new Runner("each", { target, spread, rows: Array.isArray(table) ? table : [new Unknown(text(node, scope))] });
      }
      rows.forEach((row, index) => {
        const values = spread && Array.isArray(row) ? row : [row];
        const body = args.find((arg): arg is Closure => arg instanceof Closure);
        const bound = body && target.kind === "describe" ? bindArguments(body, values) : body;
        register(target, [args[0], bound], node, scope, context, (label) =>
          row instanceof Unknown ? label : formatRowName(label, values, row, index),
        );
      });
      return undefined;
    }
    if (runner.kind === "describe" || runner.kind === "it") register(runner, args, node, scope, context);
    return undefined;
  }

  function bindArguments(closure: Closure, values: Value[]): Closure {
    const scope = new Scope(closure.scope, closure.scope.module);
    (closure.node.params as Node[]).forEach((param, index) => {
      if (param.type === "RestElement") bind(param.argument, values.slice(index), scope, silent);
      else bind(param, values[index], scope, silent);
    });
    return new Closure({ ...closure.node, params: [] } as Node, scope);
  }

  function run(statements: Node[], scope: Scope, context: Context): Returned | undefined {
    for (const statement of statements) {
      if (statement.type === "FunctionDeclaration" || statement.type === "ClassDeclaration") declare(statement, scope);
    }
    for (const statement of statements) {
      const result = runOne(statement, scope, context);
      if (result) return result;
    }
    return undefined;
  }

  function runOne(node: Node, scope: Scope, context: Context): Returned | undefined {
    switch (node.type) {
      case "ExpressionStatement":
        evaluate(node.expression, scope, context);
        return undefined;
      case "VariableDeclaration":
        for (const declarator of node.declarations as Node[]) {
          bind(declarator.id, declarator.init ? evaluate(declarator.init, scope, context) : undefined, scope, context);
        }
        return undefined;
      case "ExportNamedDeclaration":
        return node.declaration ? runOne(node.declaration, scope, context) : undefined;
      case "ReturnStatement":
        return new Returned(node.argument ? evaluate(node.argument, scope, context) : undefined);
      case "BlockStatement":
        return run(node.body, new Scope(scope, scope.module), context);
      case "IfStatement": {
        const test = evaluate(node.test, scope, context);
        if (isKnown(test)) {
          const branch = test ? node.consequent : node.alternate;
          return branch ? runOne(branch, scope, context) : undefined;
        }
        const first = runOne(node.consequent, scope, context);
        const second = node.alternate ? runOne(node.alternate, scope, context) : undefined;
        return first && second ? new Returned(new Unknown(text(node.test, scope))) : undefined;
      }
      case "ForOfStatement": {
        const list = evaluate(node.right, scope, context);
        const pattern = node.left.type === "VariableDeclaration" ? node.left.declarations[0].id : node.left;
        const items = isKnown(list) && list && typeof (list as Iterable<Value>)[Symbol.iterator] === "function" ? [...(list as Iterable<Value>)] : [new Unknown(boundNames(pattern)[0] ?? "item")];
        for (const item of items) {
          const inner = new Scope(scope, scope.module);
          bind(pattern, item, inner, context);
          const result = runOne(node.body, inner, context);
          if (result) return result;
        }
        return undefined;
      }
      case "ForStatement": {
        const inner = new Scope(scope, scope.module);
        if (node.init) {
          if (node.init.type === "VariableDeclaration") runOne(node.init, inner, context);
          else evaluate(node.init, inner, context);
        }
        for (let turn = 0; turn < 1000; turn += 1) {
          const test = node.test ? evaluate(node.test, inner, context) : true;
          if (isKnown(test) && !test) break;
          const result = runOne(node.body, inner, context);
          if (result) return result;
          if (!isKnown(test)) break;
          if (node.update) evaluate(node.update, inner, context);
        }
        return undefined;
      }
      case "TryStatement":
        return runOne(node.block, scope, context) ?? (node.finalizer ? runOne(node.finalizer, scope, context) : undefined);
      default:
        return undefined;
    }
  }

  function evaluateArguments(nodes: Node[], scope: Scope, context: Context): Value[] {
    return nodes.flatMap((node) => {
      if (node.type !== "SpreadElement") return [evaluate(node, scope, context)];
      const list = evaluate(node.argument, scope, context);
      return Array.isArray(list) ? list : [new Unknown(text(node, scope))];
    });
  }

  function evaluate(node: Node, scope: Scope, context: Context): Value {
    const unknown = () => new Unknown(text(node, scope));

    switch (node.type) {
      case "Literal":
        return node.regex ? new RegExp(node.regex.pattern, node.regex.flags) : node.value;
      case "Identifier":
        return readName(node.name, scope);
      case "TemplateLiteral":
        return (node.quasis as Node[])
          .map((quasi, index) => {
            const expression = node.expressions[index];
            return quasi.value.cooked + (expression ? show(evaluate(expression, scope, context)) : "");
          })
          .join("");
      case "ArrowFunctionExpression":
      case "FunctionExpression":
        return new Closure(node, scope);
      case "ParenthesizedExpression":
      case "TSAsExpression":
      case "TSSatisfiesExpression":
      case "TSNonNullExpression":
      case "TSTypeAssertion":
      case "TSInstantiationExpression":
      case "ChainExpression":
        return evaluate(node.expression, scope, context);
      case "AwaitExpression":
        return evaluate(node.argument, scope, context);
      case "ArrayExpression":
        return evaluateArguments((node.elements as (Node | null)[]).filter((element): element is Node => element !== null), scope, context);
      case "ObjectExpression": {
        const object: Record<string, Value> = {};
        for (const property of node.properties as Node[]) {
          if (property.type === "SpreadElement") {
            const spread = evaluate(property.argument, scope, context);
            if (isRecord(spread)) Object.assign(object, spread);
          } else {
            object[keyOf(property, scope, context)] = evaluate(property.value, scope, context);
          }
        }
        return object;
      }
      case "MemberExpression": {
        const object = evaluate(node.object, scope, context);
        const key = node.computed ? evaluate(node.property, scope, context) : node.property.name;
        return isKnown(key) ? member(object, String(key), text(node, scope)) : unknown();
      }
      case "ConditionalExpression": {
        const test = evaluate(node.test, scope, context);
        if (!isKnown(test)) return unknown();
        return evaluate(test ? node.consequent : node.alternate, scope, context);
      }
      case "LogicalExpression": {
        const left = evaluate(node.left, scope, context);
        if (!isKnown(left)) {
          evaluate(node.right, scope, context);
          return unknown();
        }
        if (node.operator === "&&") return left ? evaluate(node.right, scope, context) : left;
        if (node.operator === "||") return left ? left : evaluate(node.right, scope, context);
        return left ?? evaluate(node.right, scope, context);
      }
      case "UnaryExpression": {
        const value = evaluate(node.argument, scope, context) as any;
        if (!isKnown(value)) return unknown();
        if (node.operator === "!") return !value;
        if (node.operator === "-") return -value;
        if (node.operator === "+") return +value;
        if (node.operator === "typeof") return value instanceof Closure ? "function" : typeof value;
        return undefined;
      }
      case "BinaryExpression":
        return binary(node, evaluate(node.left, scope, context), evaluate(node.right, scope, context)) ?? unknown();
      case "AssignmentExpression": {
        const right = evaluate(node.right, scope, context);
        if (node.left.type !== "Identifier") return right;
        const slot = scope.find(node.left.name);
        const value = node.operator === "=" ? right : (binary({ ...node, operator: node.operator.slice(0, -1) }, readName(node.left.name, scope), right) ?? unknown());
        if (slot) {
          slot.value = value;
          slot.read = undefined;
        }
        return value;
      }
      case "UpdateExpression": {
        const slot = node.argument.type === "Identifier" ? scope.find(node.argument.name) : undefined;
        if (!slot || typeof slot.value !== "number") return unknown();
        const before = slot.value;
        slot.value = before + (node.operator === "++" ? 1 : -1);
        return node.prefix ? slot.value : before;
      }
      case "NewExpression": {
        const constructor = evaluate(node.callee, scope, context);
        const args = evaluateArguments(node.arguments, scope, context);
        const usable = constructible.has(constructor) && args.every(isKnown) && !(constructor === Date && args.length === 0);
        return usable ? new (constructor as new (...given: Value[]) => Value)(...args) : unknown();
      }
      case "TaggedTemplateExpression": {
        const tag = evaluate(node.tag, scope, context);
        if (!(tag instanceof Runner) || tag.kind !== "each" || !tag.options.target) return unknown();
        const values = (node.quasi.expressions as Node[]).map((expression) => evaluate(expression, scope, context));
        const keys = (node.quasi.quasis[0].value.cooked as string).trim().split("|").map((key) => key.trim());
        const rows: Value[] = [];
        for (let start = 0; start < values.length; start += keys.length) {
          rows.push(Object.fromEntries(keys.map((key, index) => [key, values[start + index]])));
        }
        return new Runner("each", { ...tag.options, rows });
      }
      case "CallExpression": {
        const { callee: target } = node;
        if (target.type === "MemberExpression") {
          const object = evaluate(target.object, scope, context);
          const key = target.computed ? evaluate(target.property, scope, context) : target.property.name;
          const method = isKnown(key) ? member(object, String(key), text(target, scope)) : new Unknown(text(target, scope));
          const args = evaluateArguments(node.arguments, scope, context);
          const bound =
            typeof method === "function" && isKnown(object) ? Object.assign(method.bind(object), {}) : method;
          if (typeof method === "function" && refused.has(method)) return unknown();
          return call(bound, args, node, scope, context);
        }
        return call(evaluate(target, scope, context), evaluateArguments(node.arguments, scope, context), node, scope, context);
      }
      case "SequenceExpression":
        return (node.expressions as Node[]).map((expression) => evaluate(expression, scope, context)).at(-1);
      default:
        return unknown();
    }
  }

  function binary(node: Node, left: any, right: any): Value {
    if (!isKnown(left) || !isKnown(right)) {
      return node.operator === "+" && (typeof left === "string" || typeof right === "string") ? show(left) + show(right) : undefined;
    }
    switch (node.operator) {
      case "+":
        return left + right;
      case "-":
        return left - right;
      case "*":
        return left * right;
      case "/":
        return left / right;
      case "%":
        return left % right;
      case "===":
        return left === right;
      case "!==":
        return left !== right;
      case "==":
        return left == right;
      case "!=":
        return left != right;
      case "<":
        return left < right;
      case ">":
        return left > right;
      case "<=":
        return left <= right;
      case ">=":
        return left >= right;
      case "in":
        return typeof right === "object" && right !== null ? left in right : undefined;
      default:
        return undefined;
    }
  }

  function countSites(module: Module, reached: Set<string>): string[] {
    const missed: string[] = [];
    const base = (node: Node): string | undefined => {
      if (node.type === "Identifier") return node.name;
      if (node.type === "MemberExpression") return ["skip", "only", "each", "for", "todo", "skipIf", "runIf", "fails"].includes(node.property.name) ? base(node.object) : undefined;
      if (node.type === "CallExpression") return base(node.callee);
      if (node.type === "TaggedTemplateExpression") return base(node.tag);
      return undefined;
    };
    const visit = (node: any) => {
      if (Array.isArray(node)) return node.forEach(visit);
      if (typeof node !== "object" || node === null || typeof node.type !== "string") return;
      if (node.type === "CallExpression" && caseNames.has(base(node.callee) ?? "")) {
        const [first, second] = node.arguments as Node[];
        const isCase = first !== undefined && second !== undefined && (["Literal", "TemplateLiteral", "Identifier"].includes(first.type) || first.operator === "+");
        if (isCase) {
          if (!reached.has(`${module.path}:${node.start}`)) {
            missed.push(`${module.source.slice(0, node.start).split("\n").length}: ${module.source.slice(first.start, first.end)}`);
          }
          return;
        }
      }
      for (const key of Object.keys(node)) if (key !== "type") visit(node[key]);
    };
    visit(module.program.body);
    return missed;
  }

  return function collect(path: string): Collected {
    const module = load(resolve(path));
    const context: Context = { path: [], cases: [], reached: new Set(), skipped: false, depth: 0 };
    run(module.program.body as Node[], module.scope, context);

    const seen = new Map<string, number>();
    const cases = context.cases.map(({ name, skipped }) => {
      const count = (seen.get(name) ?? 0) + 1;
      seen.set(name, count);
      return { name: count === 1 ? name : `${name} (${count})`, skipped };
    });
    return { cases, unreached: countSites(module, context.reached) };
  };
}

