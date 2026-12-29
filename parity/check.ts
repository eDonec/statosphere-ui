import { posix } from "node:path";
import { exists, type Module, type Node, nameOf, parse, read, walk } from "./source.ts";

interface Item {
  id: string;
  kind: string;
  from: string;
  needs: Record<string, string>;
}
interface Exclusions {
  categories: Record<string, string>;
  rules: { match: string; category: string; reason: string }[];
}

const flags = new Set(process.argv.slice(2).filter((flag) => flag.startsWith("--")));
const wanted = process.argv.slice(2).filter((flag) => !flag.startsWith("--"));
const ledger = JSON.parse(read("parity/ledger.json")) as Item[];
const asks = (item: Item, name: string): boolean => item.id === name || item.kind === name || item.id.endsWith(`/${name}`);
for (const name of wanted) if (!ledger.some((item) => asks(item, name))) throw new Error(`Nothing in the ledger is called ${name}`);
const { categories, rules } = JSON.parse(read("parity/exclusions.json")) as Exclusions;
const exclusions = rules.map((entry) => ({ ...entry, test: glob(entry.match), count: 0 }));
for (const { match, category, reason } of rules) if (!categories[category] || !reason) throw new Error(`The exclusion ${match} needs a reason and a category of the list`);

function glob(pattern: string): RegExp {
  const source = pattern
    .replace(/[.+^$()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*")
    .replace(/\{([^}]*)\}/g, (_, list: string) => `(?:${list.replaceAll(",", "|")})`);
  return new RegExp(`^${source}$`);
}

const modules = new Map<string, Module | undefined>();
const module = (path: string): Module | undefined => {
  if (!modules.has(path)) modules.set(path, exists(path) ? parse(path) : undefined);
  return modules.get(path);
};
const texts = new Map<string, string>();
const text = (path: string): string => {
  if (!texts.has(path)) texts.set(path, exists(path) ? read(path) : "");
  return texts.get(path)!;
};
const cliText = walk("packages/cli")
  .filter((path) => /\/src\/.*\.(json|ts)$/.test(path) && !path.includes("test"))
  .map(text)
  .join("\n");
const site = walk("apps/www/dist");
const native = new Set(["disabled", "value", "id", "name", "placeholder", "required", "form", "type", "tabIndex", "role", "dir", "autoComplete", "min", "max", "step", "src", "alt", "style", "onClick"]);
const renamed: Record<string, string> = { readOnly: "readonly", className: "class", setApi: "onApi" };

const near = (from: Module, name: string): { at: Module; name: string } | undefined => {
  const source = from.imports[name];
  if (!source?.from.startsWith(".")) return undefined;
  const path = posix.join(posix.dirname(from.path), source.from);
  const at = module(`${path}.tsx`) ?? module(`${path}.ts`);
  return at && { at, name: source.name };
};

interface Taken {
  names: Set<string>;
  element: boolean;
  without: Set<string>;
}
const nothing: Taken = { names: new Set(), element: false, without: new Set() };
const joined = (all: Taken[]): Taken => {
  const elements = all.filter(({ element }) => element);
  return {
    names: new Set(all.flatMap(({ names }) => [...names])),
    element: elements.length > 0,
    without: new Set(elements.length > 0 ? [...elements[0]!.without].filter((name) => elements.every(({ without }) => without.has(name))) : []),
  };
};
const literals = (node: Node): string[] => (node.type === "TSUnionType" ? (node.types as Node[]).flatMap(literals) : node.type === "TSLiteralType" ? [nameOf(node.literal as Node)] : []);

const taken = (from: Module, node: Node | null | undefined): Taken => {
  if (!node) return nothing;
  if (node.type === "TSTypeAnnotation" || node.type === "TSParenthesizedType" || node.type === "TSTypeAliasDeclaration") return taken(from, node.typeAnnotation as Node);
  if (node.type === "TSIntersectionType" || node.type === "TSUnionType") return joined((node.types as Node[]).map((type) => taken(from, type)));
  if (node.type === "TSIndexedAccessType") return { ...nothing, element: true };
  if (node.type === "TSTypeLiteral") return { ...nothing, names: new Set((node.members as Node[]).flatMap(({ key }) => (key ? [nameOf(key as Node)] : []))) };
  if (node.type === "TSInterfaceDeclaration") {
    const own = ((node.body as Node).body as Node[]).flatMap(({ key }) => (key ? [nameOf(key as Node)] : []));
    return joined([{ ...nothing, names: new Set(own) }, ...((node.extends as Node[]) ?? []).map((parent) => named(from, nameOf(parent.expression as Node), parent.typeArguments as Node | null))]);
  }
  return node.type === "TSTypeReference" ? named(from, nameOf(node.typeName as Node), node.typeArguments as Node | null) : nothing;
};

const named = (from: Module, name: string, given: Node | null | undefined): Taken => {
  const [first, second] = (given?.params as Node[] | undefined) ?? [];
  if (name === "Props") return { ...nothing, element: true };
  if (first?.type === "TSTypeQuery") return propsOf(from, nameOf(first.exprName as Node));
  if (["Partial", "Required", "Readonly"].includes(name)) return taken(from, first);
  if (name === "Omit" || name === "Pick") {
    const all = taken(from, first);
    const some = new Set(second ? literals(second) : []);
    if (name === "Pick") return { ...nothing, names: some };
    return { names: new Set([...all.names].filter((one) => !some.has(one))), element: all.element, without: new Set([...all.without, ...some]) };
  }
  if (from.types[name]) return taken(from, from.types[name]);
  const other = near(from, name);
  return other ? named(other.at, other.name, given) : nothing;
};

const propsOf = (from: Module, name: string): Taken => {
  const part = from.parts[name];
  if (part) return part.alias ? propsOf(from, part.alias) : joined([{ ...nothing, names: new Set(Object.keys(part.props)) }, taken(from, part.annotation)]);
  const other = near(from, name);
  return other ? propsOf(other.at, other.name) : nothing;
};

const takes = (from: Module, name: string, prop: string): boolean => {
  const { names, element, without } = propsOf(from, name);
  return names.has(prop) || (element && native.has(prop) && !without.has(prop));
};

const reaches = (from: Module, name: string, wants: RegExp, seen = new Set<string>()): boolean => {
  const part = from.parts[name];
  if (!part) {
    const other = near(from, name);
    return other !== undefined && reaches(other.at, other.name, wants, seen);
  }
  const key = `${from.path}#${name}`;
  if (seen.has(key)) return false;
  seen.add(key);
  return wants.test(part.text) || [...Object.keys(from.parts), ...Object.keys(from.imports)].some((other) => new RegExp(`\\b${other}\\b`).test(part.text) && reaches(from, other, wants, seen));
};

const variantsOf = (from: Module, name: string): Record<string, string[]> | undefined => {
  if (from.variants[name]) return from.variants[name];
  const other = near(from, name);
  return other && variantsOf(other.at, other.name);
};

const built = (route: string): boolean => {
  const file = route.endsWith("/") ? `${route}index.html` : route;
  if (!file.includes("[")) return exists(`apps/www/dist${file}`);
  const pattern = new RegExp(`^apps/www/dist${file.replace(/\/\[\[?\.\.\.\w+\]\]?/g, "(?:/.+)?").replace(/\[\w+\]/g, "[^/]+")}$`);
  return site.some((path) => pattern.test(path));
};

const plain = (html: string): string =>
  html
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/[`*\\]|\]\([^)]*\)|\[/g, "")
    .toLowerCase();

const pages = new Map<string, string>();
const page = (route: string): string => {
  if (!pages.has(route)) pages.set(route, text(`apps/www/dist${route}index.html`));
  return pages.get(route)!;
};

function shown({ id, kind, needs }: Item, need: string): boolean {
  const name = id.slice(kind.length + 1);
  const colon = need.indexOf(":");
  const fact = colon < 0 ? need : need.slice(0, colon);
  const rest = colon < 0 ? "" : need.slice(colon + 1);
  if (kind === "ui") {
    const ours = module(`packages/ui/src/ui/${name}.tsx`);
    if (!ours || fact === "file") return ours !== undefined;
    if (fact === "export") return ours.exports.includes(rest) || (module(`packages/ui/src/lib/${name}.ts`)?.exports.includes(rest) ?? false);
    if (fact === "variant") {
      const [, title, group, value] = /^(\w+)\.(\w+)=(.+)$/.exec(rest)!;
      const all = `export:${title}` in needs ? [variantsOf(ours, title!)] : Object.values(ours.variants);
      return all.some((looks) => looks?.[group!]?.includes(value!));
    }
    const [, part, what] = /^(\w+)[.=](.+)$/.exec(rest)!;
    if (fact === "slot") return reaches(ours, part!, new RegExp(`["']${what}["']`));
    if (fact === "class") return reaches(ours, part!, new RegExp(`\\b${what}(?![\\w-])`));
    return takes(ours, part!, what!) || takes(ours, part!, renamed[what!] ?? what!);
  }
  if (kind === "example") return /export default|export \{ \w+ as default/.test(text(`apps/www/src/examples/${name}.tsx`));
  if (kind === "preview") return exists(`apps/www/src/previews/${name}.tsx`);
  if (kind === "chart") return exists(`apps/www/src/charts/${name}.tsx`);
  if (kind === "block") return exists(`apps/www/src/blocks/${name}/${rest}`);
  if (kind === "hook" || kind === "lib") return ["ts", "tsx", "client.ts"].some((end) => ["lib", "hooks", "behaviours"].some((folder) => exists(`packages/ui/src/${folder}/${name}.${end}`)));
  if (kind === "style") return text(`packages/ui/src/styles/style-${name}.css`).includes(`@utility ${rest} {`);
  if (kind === "icons") return text(`packages/ui/src/icons/${name}.tsx`).includes(`export const ${rest} =`);
  if (kind === "theme" || kind === "font") return new RegExp(`name"?: "${name}"`).test(cliText);
  if (kind === "command") return new RegExp(fact === "option" ? `--${rest}\\b` : `"${rest}"|\\b${rest}:`).test(cliText);
  if (kind === "skill") return exists(`skills/${name.replace("shadcn", "statosphere-ui")}/${rest.replace("shadcn", "statosphere-ui")}`);
  if (kind === "template") return exists(`templates/${name}`);
  if (fact === "route") return built(needs.route!);
  if (fact === "heading") return plain(page(needs.route!)).includes(plain(rest));
  if (fact === "preview") return page(needs.route!).includes(`data-preview="${rest}"`);
  return false;
}

const totals: Record<string, { done: number; missing: number; excluded: number }> = {};
const report: string[] = [];
let missingInWanted = 0;

for (const item of ledger) {
  const total = (totals[item.kind] ??= { done: 0, missing: 0, excluded: 0 });
  const missing: string[] = [];
  for (const need of Object.keys(item.needs)) {
    const key = `${item.id}#${need}`;
    const rule = exclusions.find((entry) => entry.test.test(key));
    if (rule) {
      rule.count += 1;
      total.excluded += 1;
    } else if (shown(item, need)) total.done += 1;
    else {
      total.missing += 1;
      missing.push(need);
    }
  }
  if (missing.length === 0 || (wanted.length > 0 && !wanted.some((name) => asks(item, name)))) continue;
  missingInWanted += missing.length;
  report.push(`${item.id} (${item.from}): ${missing.includes("file") || missing.includes("route") ? "not there" : missing.join(", ")}`);
}

if (wanted.length > 0 || flags.has("--all")) console.log(report.join("\n") || "Nothing is missing.");
console.table(totals);
const excluded = Object.fromEntries(Object.keys(categories).map((name) => [name, exclusions.filter((entry) => entry.category === name).reduce((sum, entry) => sum + entry.count, 0)]));
console.log(`Excluded facts: ${Object.entries(excluded).map(([name, count]) => `${name} ${count}`).join(", ")}; ${Object.values(excluded).reduce((sum, count) => sum + count, 0)} of ${ledger.reduce((sum, item) => sum + Object.keys(item.needs).length, 0)}`);
for (const { match } of exclusions.filter((entry) => entry.count === 0)) console.log(`An exclusion matches nothing: ${match}`);
if (missingInWanted > 0 && (wanted.length > 0 || flags.has("--strict"))) process.exitCode = 1;
