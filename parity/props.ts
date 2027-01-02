import { readdirSync } from "node:fs";
import { exists, read } from "./source.ts";

const shadcn = ".reference/ui/apps/v4/";
const ours = "packages/ui/src/";
const native =
  /^(className|id|style|key|ref|children|title|dir|lang|role|tabIndex|hidden|aria-.*|data-.*|on(?!Select)[A-Z][a-z]+|on(Key|Mouse|Pointer|Focus|Double)[A-Z]\w*|type|name|placeholder|htmlFor|href|target|rel|src|alt|autoComplete|autoFocus|min|max|step|pattern|rows|cols|required|readOnly|width|height|colSpan|scope|maxLength|minLength|inputMode|form|label)$/;
const fields = /<"(input|textarea|select|option|button|optgroup)">/;
const fieldProps = /^(value|defaultValue|defaultChecked|checked|disabled)$/;

interface Known {
  waits: Record<string, string>;
  renamed: Record<string, { to: string; why: string }>;
  never: Record<string, string>;
}

const files = (folder: string, end: string): string[] =>
  exists(folder)
    ? readdirSync(folder, { recursive: true, encoding: "utf8" })
        .filter((file) => file.endsWith(end))
        .map((file) => `${folder}/${file.replaceAll("\\", "/")}`)
        .sort()
    : [];

function closing(text: string, at: number): number {
  const pairs: Record<string, string> = { "{": "}", "(": ")" };
  const open = text[at]!;
  let depth = 0;
  for (let place = at; place < text.length; place++) {
    if (text[place] === open) depth++;
    else if (text[place] === pairs[open] && --depth === 0) return place + 1;
  }
  return text.length;
}

function* tags(text: string): Generator<[name: string, props: string[]]> {
  for (const match of text.matchAll(/<([A-Z]\w*)(?=[\s/>])/g)) {
    let at = match.index + match[0].length;
    const props: string[] = [];
    while (at < text.length && text[at] !== ">" && !text.startsWith("/>", at)) {
      if (/\s/.test(text[at]!)) at++;
      else if (text[at] === "{") at = closing(text, at);
      else {
        const name = /^[A-Za-z][\w:-]*/.exec(text.slice(at))?.[0];
        if (!name) break;
        props.push(name);
        at += name.length;
        const value = /^\s*=\s*/.exec(text.slice(at));
        if (!value) continue;
        at += value[0].length;
        if (text[at] === "{") at = closing(text, at);
        else at = text.indexOf(text[at]!, at + 1) + 1;
      }
    }
    yield [match[1]!, props];
  }
}

const excluded = new Set(["message", "message-scroller", "bubble", "attachment", "marker", "trace", "questionnaire"]);
const theirs = new Map<string, string[]>();
for (const file of files(`${shadcn}registry/bases/base/ui`, ".tsx")) {
  const component = file.split("/").at(-1)!.slice(0, -4);
  if (excluded.has(component)) continue;
  for (const list of read(file).matchAll(/export \{([^}]*)\}/g))
    for (const name of list[1]!.split(",")) if (/^[A-Z]/.test(name.trim())) theirs.set(name.trim(), [...(theirs.get(name.trim()) ?? []), component]);
}

const used = new Map<string, Map<string, Set<string>>>();
const pages = [
  ...files(`${shadcn}examples/base`, ".tsx"),
  ...files(`${shadcn}content/docs/components/base`, ".mdx"),
  ...files(`${shadcn}content/docs/forms`, ".mdx"),
  ...files(`${shadcn}registry/bases/base/blocks`, ".tsx"),
  ...files(`${shadcn}registry/bases/base/examples`, ".tsx"),
];
for (const file of pages) {
  const text = read(file);
  const from = new Map<string, string>();
  for (const [, list, path] of text.matchAll(/import \{([^}]*)\} from "([^"]*)"/g)) for (const name of list!.split(",")) from.set(name.replace(/\btype\b/, "").trim(), path!);
  for (const [name, props] of tags(text)) {
    const owners = theirs.get(name);
    const path = from.get(name);
    const component = owners?.find((owner) => (path ? path.endsWith(`/ui/${owner}`) : owners.length === 1));
    if (!component) continue;
    const part = `${component}/${name}`;
    for (const prop of props) {
      const of = used.get(part) ?? new Map<string, Set<string>>();
      used.set(part, of.set(prop, (of.get(prop) ?? new Set()).add(file.slice(shadcn.length))));
    }
  }
}

const declared = new Map<string, Map<string, string>>();
for (const file of [...files(`${ours}ui`, ".tsx"), ...files(`${ours}lib`, ".tsx"), ...files(`${ours}lib`, ".ts"), ...files(`${ours}charts`, ".tsx")]) {
  const text = read(file);
  const starts = [...text.matchAll(/^(?:export )?(?:async )?(?:function|const|type|interface) (\w+)/gm)];
  declared.set(file, new Map(starts.map((start, at) => [start[1]!, text.slice(start.index, starts[at + 1]?.index)])));
}
const fileOf = (component: string): string => `${ours}ui/${component}.tsx`;
const homeOf = (part: string): [string, string] => {
  const [component, name] = part.split("/") as [string, string];
  const file = fileOf(component);
  const [, own, path] = (declared.has(file) && new RegExp(`export \\{ (\\w+) as ${name} \\} from "\\.\\./([^"]+)"`).exec(read(file))) || [];
  return own ? [`${ours}${path}.tsx`, own] : [file, name];
};
const has = (part: string): boolean => {
  const [file, name] = homeOf(part);
  return declared.get(file)?.get(name)?.startsWith("export") ?? false;
};

function takes(file: string, name: string, prop: string, seen = new Set<string>()): boolean {
  const home = declared.get(file)?.has(name) ? file : [...declared].find(([, names]) => names.get(name)?.startsWith("export"))?.[0];
  if (!home || seen.has(`${home}#${name}`)) return false;
  seen.add(`${home}#${name}`);
  const text = declared.get(home)!.get(name)!;
  const open = text.indexOf("(");
  const whole = /^(export )?(type|interface) /.test(text) ? text : text.slice(0, open < 0 ? undefined : closing(text, open));
  const head = whole.replace(/\([^()]*\) =>/g, "=>");
  if (new RegExp(`(?<![\\w.-])${prop}(?=\\??:|,| =| \\}|\\n)`).test(head)) return true;
  if (fieldProps.test(prop) && fields.test(head) && !new RegExp(`Omit<[^>]*>, [^>]*"${prop}"`).test(head)) return true;
  const named = [...head.matchAll(/\b[A-Z]\w+/g)].map(([other]) => other);
  const passed = whole === text ? [] : [...tags(text.slice(whole.length))].map(([other]) => other).filter((other) => new RegExp(`<${other}\\b[^<]*\\{\\.\\.\\.props\\}`).test(text));
  return [...named, ...passed].some((other) => takes(home, other, prop, seen));
}

const known = JSON.parse(read("parity/props.json")) as Known;
const parts = [...theirs].flatMap(([name, components]) => components.map((component) => `${component}/${name}`)).sort();
const absent = parts.filter((part) => !has(part));
const missing = new Map<string, Set<string>>();
for (const [part, props] of used) {
  if (has(part)) for (const [prop, places] of props) if (!native.test(prop) && !takes(...homeOf(part), prop)) missing.set(`${part}.${prop}`, places);
}

const reasons = { ...known.waits, ...known.renamed, ...known.never };
const found = new Map([...absent.map((part) => [part, "is not in our library"] as const), ...[...missing].map(([prop, places]) => [prop, `is not taken, and shadcn uses it in ${places.size} files, such as ${[...places][0]}`] as const)]);
const untaken = Object.entries(known.renamed).filter(([name, { to }]) => {
  const [component, part] = name.slice(0, name.lastIndexOf(".")).split("/") as [string, string];
  return !takes(fileOf(component), part, to);
});
const takenNow = (name: string): boolean => {
  const [component, part] = name.slice(0, name.lastIndexOf(".")).split("/") as [string, string];
  return !has(`${component}/${part}`) || takes(fileOf(component), part, name.slice(name.lastIndexOf(".") + 1));
};
const wrong = [
  ...untaken.map(([name, { to }]) => `${name} is said to be ${to} here, which is not taken`),
  ...[...found].filter(([name]) => !reasons[name]).map(([name, what]) => `${name} ${what}`),
  ...Object.keys(reasons).filter((name) => !found.has(name) && takenNow(name)).map((name) => `${name} is taken now, or its part is gone: take it out of parity/props.json`),
].sort();

const count = [...used.values()].reduce((sum, props) => sum + props.size, 0);
console.log(`${count} props on ${used.size} parts of shadcn. ${Object.keys(known.waits).length} still wait, ${Object.keys(known.renamed).length} has another name here, ${Object.keys(known.never).length} are left out for good.\n`);
for (const [name, reason] of Object.entries(known.waits)) console.log(`${name.padEnd(44)} ${reason}`);
for (const [name, { to, why }] of Object.entries(known.renamed)) console.log(`${name.padEnd(44)} ${to}. ${why}`);
for (const line of wrong) console.error(line);
process.exitCode = wrong.length ? 1 : 0;
