import { exists, type Module, parse, read, walk } from "./source.ts";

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
const renamed: Record<string, string> = { readOnly: "readonly", className: "class" };

const surface = (from: Module, name: string): string => {
  const part = from.parts[name];
  if (!part) return "";
  const seen = new Set<string>();
  const open = (source: string): string =>
    source +
    [...source.matchAll(/\b([A-Z]\w+)\b/g)]
      .map((match) => match[1]!)
      .filter((type) => from.types[type] && !seen.has(type) && seen.add(type))
      .map((type) => open(from.types[type]!))
      .join("");
  return `${Object.keys(part.props).join(" ")} ${open(part.annotation || part.text)}`;
};

const reaches = (from: Module, name: string, wants: RegExp, seen = new Set<string>()): boolean => {
  const part = from.parts[name];
  if (!part || seen.has(name)) return false;
  seen.add(name);
  return wants.test(part.text) || Object.keys(from.parts).some((other) => new RegExp(`\\b${other}\\b`).test(part.text) && reaches(from, other, wants, seen));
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
    if (fact === "export") return ours.exports.includes(rest);
    if (fact === "variant") {
      const [, title, group, value] = /^(\w+)\.(\w+)=(.+)$/.exec(rest)!;
      return ours.variants[title!]?.[group!]?.includes(value!) ?? false;
    }
    const [, part, what] = /^(\w+)[.=](.+)$/.exec(rest)!;
    if (fact === "slot") return reaches(ours, part!, new RegExp(`["']${what}["']`));
    if (fact === "class") return reaches(ours, part!, new RegExp(`\\b${what}(?![\\w-])`));
    const own = surface(ours, part!);
    return new RegExp(`\\b${renamed[what!] ?? what}\\b`).test(own) || (native.has(what!) && /Props\b/.test(own));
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

const later = (key: string): boolean => /^(chart\/|ui\/chart#|example\/chart|preview\/chart|route\/charts|docs\/components\/chart#)/.test(key);
const totals: Record<string, { done: number; missing: number; later: number; excluded: number }> = {};
const report: string[] = [];
let missingInWanted = 0;

for (const item of ledger) {
  const total = (totals[item.kind] ??= { done: 0, missing: 0, later: 0, excluded: 0 });
  const missing: string[] = [];
  for (const need of Object.keys(item.needs)) {
    const key = `${item.id}#${need}`;
    const rule = exclusions.find((entry) => entry.test.test(key));
    if (rule) {
      rule.count += 1;
      total.excluded += 1;
    } else if (shown(item, need)) total.done += 1;
    else if (later(key)) total.later += 1;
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
