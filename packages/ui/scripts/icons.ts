import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

type Node = readonly [string, Record<string, string | number>];
type Library = "lucide" | "tabler" | "hugeicons" | "phosphor" | "remixicon";

const packageDir = (name: string): string => {
  const dir = createRequire(import.meta.url).resolve.paths(name)?.map((path) => join(path, name)).find((path) => existsSync(path));
  if (!dir) throw new Error(`${name} is not installed`);
  return dir;
};
const app = new URL("../../../.reference/ui/apps/v4/", import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const out = new URL("../src/icons/", import.meta.url);
const extra = JSON.parse(readFileSync(new URL("./icons-extra.json", import.meta.url), "utf8")) as Record<Library, string[]>;

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.name !== "node_modules" && !entry.name.startsWith("."))
    .flatMap((entry) => {
      const path = join(dir, entry.name);
      return entry.isDirectory() ? files(path) : /\.(tsx|mdx)$/.test(entry.name) ? [path] : [];
    });
const pascal = (name: string): string => name.replace(/(^|[-_ ])(\w)/g, (_, _dash, letter: string) => letter.toUpperCase());
const kebab = (name: string): string =>
  name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/([a-z])([0-9])/g, "$1-$2").toLowerCase();

const names: Record<Library, Set<string>> = {
  lucide: new Set(extra.lucide),
  tabler: new Set(extra.tabler),
  hugeicons: new Set(extra.hugeicons),
  phosphor: new Set(extra.phosphor),
  remixicon: new Set(extra.remixicon),
};
for (const library of Object.keys(names) as Library[]) {
  const listed = readFileSync(join(app, `registry/icons/__${library}__.ts`), "utf8");
  for (const [, name] of listed.matchAll(/export \{ (\w+)/g)) names[library].add(name!);
}
const packages: Record<string, Library> = {
  "lucide-react": "lucide",
  "@tabler/icons-react": "tabler",
  "@hugeicons/core-free-icons": "hugeicons",
  "@phosphor-icons/react": "phosphor",
  "@remixicon/react": "remixicon",
};
for (const file of files(app)) {
  for (const [, list, from] of readFileSync(file, "utf8").matchAll(/import \{([^}]*)\} from "([^"]+)"/g)) {
    const library = packages[from!];
    if (!library) continue;
    for (const item of list!.split(",")) {
      const name = item.trim().split(" as ")[0]!;
      if (/^[A-Z]/.test(name) && !/^(LucideIcon|LucideProps|Icon|IconNode|TablerIcon)$/.test(name)) names[library].add(name);
    }
  }
}

const attributes = (values: Record<string, string | number>): string =>
  Object.entries(values)
    .filter(([name]) => name !== "key")
    .map(([name, value]) => ` ${name}="${value}"`)
    .join("");
const nodes = (list: readonly Node[]): string => list.map(([tag, values]) => `<${tag}${attributes(values)} />`).join("");
const inner = (svg: string): string =>
  svg
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/^[\s\S]*?<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "")
    .replace(/<path stroke="none" d="M0 0h24v24H0z" fill="none"\s*\/>/, "")
    .replace(/\s*\n\s*/g, " ")
    .trim();

interface Family {
  shared: (name: string) => string;
  own: (name: string) => string;
  body: (name: string) => string | undefined;
}

const lucide = (await import("lucide")) as unknown as Record<string, [string, unknown, Node[]]>;
const hugeicons = (await import("@hugeicons/core-free-icons")) as unknown as Record<string, Node[]>;
const tablerDir = join(packageDir("@tabler/icons"), "icons");
const tabler = new Map<string, string>();
for (const [folder, end] of [["outline", ""], ["filled", "Filled"]] as const) {
  for (const file of readdirSync(join(tablerDir, folder))) tabler.set(`Icon${pascal(file.slice(0, -4))}${end}`, join(tablerDir, folder, file));
}
const phosphorDir = join(packageDir("@phosphor-icons/core"), "assets/regular");
const phosphorAliases: Record<string, string> = { ActivityIcon: "PulseIcon", FileSearchIcon: "FileMagnifyingGlassIcon" };
const phosphor = new Map(readdirSync(phosphorDir).map((file) => [`${pascal(file.slice(0, -4))}Icon`, join(phosphorDir, file)]));
const remixDir = join(packageDir("remixicon"), "icons");
const remix = new Map(
  readdirSync(remixDir).flatMap((folder) =>
    readdirSync(join(remixDir, folder)).map((file) => [`Ri${pascal(file.slice(0, -4))}`, join(remixDir, folder, file)] as const),
  ),
);
const read = (path: string | undefined): string | undefined => (path ? inner(readFileSync(path, "utf8")) : undefined);
const stroke = `fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
const square = `width="24" height="24" viewBox="0 0 24 24"`;

const families: Record<Library, Family> = {
  lucide: {
    shared: () => `${square} ${stroke}`,
    own: (name) => `lucide lucide-${kebab(name.replace(/Icon$/, ""))}`,
    body: (name) => {
      const icon = lucide[name] ?? lucide[name.replace(/Icon$/, "")] ?? lucide[name.replace(/^Lucide/, "")];
      return icon && nodes(icon[2]);
    },
  },
  tabler: {
    shared: (name) => `${square} ${name.endsWith("Filled") ? `fill="currentColor" stroke="none"` : stroke}`,
    own: (name) => `tabler-icon tabler-icon-${kebab(name.slice(4))}`,
    body: (name) => read(tabler.get(name)),
  },
  hugeicons: {
    shared: () => `${square} fill="none" color="currentColor"`,
    own: () => "",
    body: (name) =>
      hugeicons[name] &&
      nodes(
        hugeicons[name].map(([tag, values]) => {
          const renamed = Object.fromEntries(Object.entries(values).map(([key, value]) => [key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`), value]));
          return [tag, { ...renamed, ...(renamed["stroke-width"] ? { "stroke-width": 2 } : {}) }] as const;
        }),
      ),
  },
  phosphor: {
    shared: () => `width="1em" height="1em" fill="currentColor" viewBox="0 0 256 256"`,
    own: () => "",
    body: (name) => read(phosphor.get(phosphorAliases[name] ?? name) ?? phosphor.get(`${name}Icon`)),
  },
  remixicon: { shared: () => `${square} fill="currentColor"`, own: () => "remixicon", body: (name) => read(remix.get(name)) },
};

let missing = 0;
for (const [library, family] of Object.entries(families) as [Library, Family][]) {
  const lines = [`type Props = JSX.IntrinsicElements["svg"];`, ""];
  for (const name of [...names[library]].sort()) {
    const body = family.body(name);
    if (!body) {
      console.error(`${library} has no ${name}`);
      missing += 1;
      continue;
    }
    const own = family.own(name);
    const look = own ? ` class={["${own}", look]}` : ` class={look}`;
    const tag = family.shared(name).replace(`stroke-width="2"`, "stroke-width={2}");
    lines.push(
      `export const ${name} = ({ class: look, ...props }: Props) => (`,
      `  <svg xmlns="http://www.w3.org/2000/svg" ${tag}${look} aria-hidden={props["aria-label"] || props["aria-labelledby"] || props.role ? undefined : "true"} {...props}>${body}</svg>`,
      ");",
      "",
    );
  }
  writeFileSync(new URL(`${library}.tsx`, out), lines.join("\n"));
}
writeFileSync(
  new URL("icon.tsx", out),
  `${(Object.keys(families) as Library[]).map((library) => `import * as ${library} from "./${library}";`).join("\n")}
import { cn } from "../lib/cn";
import { IconLibrary } from "../lib/icon-library";

const libraries = { ${Object.keys(families).join(", ")} };

type Names = { [Library in keyof typeof libraries]?: keyof (typeof libraries)[Library] };

export function Icon({ lucide: a, tabler: b, hugeicons: c, phosphor: d, remixicon: e, ...props }: Names & JSX.IntrinsicElements["svg"]) {
  const library = $use(IconLibrary);
  const names: Names = { lucide: a, tabler: b, hugeicons: c, phosphor: d, remixicon: e };
  const find = (from: keyof Names) => (libraries[from] as Record<string, (props: JSX.IntrinsicElements["svg"]) => JSX.Element>)[names[from] ?? ""];
  if (library === "every") {
    const paint = cn(props.class as Parameters<typeof cn>[0]).match(/\\S*(?:fill|stroke)-\\S+/g)?.join(" ") ?? "";
    return (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden={props["aria-label"] || props.role ? undefined : "true"} {...props}>
        {(Object.keys(libraries) as (keyof Names)[]).map((from) => {
          const One = find(from);
          return One ? <One class={\`size-full! icons-\${from} \${paint}\`} /> : null;
        })}
      </svg>
    );
  }
  const Tag = find(library);
  return Tag ? <Tag {...props} /> : null;
}
`,
);
if (missing > 0) process.exitCode = 1;

const sources: Record<string, string> = {
  lucide: "https://lucide.dev",
  "@tabler/icons": "https://tabler.io/icons",
  "@hugeicons/core-free-icons": "https://hugeicons.com",
  "@phosphor-icons/core": "https://phosphoricons.com",
  remixicon: "https://remixicon.com",
};
const licences = Object.entries(sources).map(([name, address]) => {
  const dir = packageDir(name);
  const { version, license } = JSON.parse(readFileSync(join(dir, "package.json"), "utf8")) as { version: string; license: string };
  const file = readdirSync(dir).find((entry) => /^licen[cs]e(?:$|\.)/i.test(entry));
  const text = file ? readFileSync(join(dir, file), "utf8").replace(/\r/g, "").trim() : `The package has no file of its licence. Its package.json says: ${license}`;
  return `${name} ${version}, ${license}\n${address}\n\n${text}\n`;
});
writeFileSync(
  new URL("../THIRD-PARTY-LICENSES.txt", import.meta.url),
  [`The icons in src/icons of @statosphere/ui, and the check marks of its checkbox, are drawings of these five sets.\nThey were turned from SVG files into StatoSphere components: the paths are theirs, the elements around them are not.\n`, ...licences].join(`\n${"-".repeat(72)}\n\n`) + `\n${readFileSync(new URL("licences-charts.txt", import.meta.url), "utf8")}`,
);
