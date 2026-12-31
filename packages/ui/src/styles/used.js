import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { basename, dirname, extname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const own = "@statosphere/ui";
const code = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mts",
  ".cts",
  ".mjs",
  ".cjs",
  ".md",
  ".mdx",
  ".html",
  ".vue",
  ".svelte",
  ".astro",
]);
const prose = new Set([".md", ".mdx"]);
const quoted = /(["'`])@statosphere\/ui(\/(?:(?!\1)[^\n])*)?\1/g;
const imported = /(?:\bfrom|\bimport|\brequire)\s*\(?\s*(["'`])((?:(?!\1)[^\n])+)\1/g;
const near = /(["'`])(\.\.?\/(?:(?!\1)[^\n])*)\1/g;
const open = /[*?]|\$\{|\\/;

class Unsure extends Error {}

const source = realpathSync(resolve(dirname(fileURLToPath(import.meta.url)), ".."));
const everything = [{ base: source, pattern: "**/*" }];

const stat = (path) => statSync(path, { throwIfNoEntry: false });
const isFile = (path) => stat(path)?.isFile() ?? false;
const isFolder = (path) => stat(path)?.isDirectory() ?? false;
const isIn = (path, folder) => {
  const way = relative(folder, path);
  return way === "" || (way !== ".." && !way.startsWith(`..${sep}`) && !isAbsolute(way));
};
const ends = [
  "",
  ".tsx",
  ".ts",
  ".mts",
  ".cts",
  ".jsx",
  ".js",
  ".mjs",
  ".cjs",
  ".json",
  "/index.tsx",
  "/index.ts",
  "/index.jsx",
  "/index.js",
];
const fileAt = (path) => {
  const written = path.replace(/\.([mc]?)js(x?)$/, ".$1ts$2");
  return [...ends.map((end) => path + end), written, `${written}x`].find(isFile);
};

const names = Object.entries(JSON.parse(readFileSync(join(source, "../package.json"), "utf8")).exports).map(
  ([name, to]) => [name.slice(2).split("*"), to],
);

export function fileOf(name) {
  for (const [[start, end], to] of names) {
    if (
      end === undefined
        ? name !== start
        : !name.startsWith(start) || !name.endsWith(end) || name.length < start.length + end.length
    )
      continue;
    const path = join(source, "..", to.replaceAll("*", name.slice(start.length, name.length - (end?.length ?? 0))));
    if (isFile(path)) return path;
  }
  return undefined;
}

export function closure(paths) {
  const found = new Set(paths);
  for (const path of found) {
    if (extname(path) === ".css") continue;
    for (const [, , to] of readFileSync(path, "utf8").matchAll(imported)) {
      if (!to.startsWith(".")) continue;
      const next = fileAt(resolve(dirname(path), to));
      if (!next) throw new Unsure(`${path} imports "${to}"`);
      found.add(next);
    }
  }
  return found;
}

const withoutComments = (text) =>
  text
    .replace(/("(?:\\.|[^"\\])*")|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, "$1")
    .replace(/("(?:\\.|[^"\\])*")|,(?=\s*[}\]])/g, "$1");
const parse = (text, name) => {
  try {
    return JSON.parse(withoutComments(text.replace(/^\uFEFF/, "")));
  } catch {
    throw new Unsure(`${name} cannot be read`);
  }
};

const above = (folder) => {
  const all = [folder];
  for (let at = folder; dirname(at) !== at; at = dirname(at)) all.push(dirname(at));
  return all;
};

const projectOf = (root) =>
  above(root).findLast(
    (folder) =>
      existsSync(join(folder, "pnpm-workspace.yaml")) ||
      (isFile(join(folder, "package.json")) &&
        /"workspaces"\s*:/.test(readFileSync(join(folder, "package.json"), "utf8"))),
  ) ?? root;

function usedBy(site) {
  const root = realpathSync(site);
  const project = projectOf(root);
  const uses = new Set();
  const read = new Set();
  const packages = new Set();
  const folders = [];
  const files = [];
  const bases = new Set();
  const nameOf = (path) => (isIn(path, project) ? relative(root, path) : path).replaceAll(sep, "/");
  const unsure = (path, text) => {
    throw new Unsure(`${nameOf(path)} has ${text}`);
  };

  const use = (path, name, written) => {
    if (name.startsWith("styles/")) return;
    const file = open.test(name) ? undefined : fileOf(name);
    if (!file) unsure(path, written);
    uses.add(file);
  };

  const readUses = (path, text) => {
    for (const [written, , name = ""] of text.matchAll(quoted)) use(path, name.slice(1), written);
  };

  const reach = (path, to, written) => {
    const fixed = open.test(to) ? to.slice(0, to.search(open)) : to;
    const isOpen = fixed !== to;
    const target = resolve(dirname(path), fixed);
    const folder = isOpen && !/[\\/]$/.test(fixed) ? dirname(target) : target;
    const file = isOpen ? undefined : fileAt(target);
    if (file && isIn(realpathSync(file), source)) {
      if (extname(file) !== ".css") uses.add(realpathSync(file));
    } else if (isIn(folder, source) || (isOpen && isIn(source, folder) && !isIn(root, source))) unsure(path, written);
    else if (isIn(target, root) && !isIn(root, folder)) return;
    else if (file) files.push(file);
    else if (isFolder(folder) && !isIn(root, folder)) {
      if (!isIn(folder, project)) unsure(path, written);
      folders.push(folder);
    } else if (isOpen && isIn(root, folder) && folder !== root) unsure(path, written);
  };

  const findPackage = (name, from) => {
    if (name === own || name.startsWith(".") || name.startsWith("node:") || isAbsolute(name)) return;
    const at = above(from)
      .filter((folder) => basename(folder) !== "node_modules")
      .map((folder) => join(folder, "node_modules", name))
      .find((folder) => isFile(join(folder, "package.json")));
    if (at) packages.add(realpathSync(at));
  };

  const readConfig = (path) => {
    if (read.has(path)) return;
    read.add(path);
    const { extends: parents = [], compilerOptions: { baseUrl, paths = {} } = {} } = parse(
      readFileSync(path, "utf8"),
      nameOf(path),
    );
    for (const parent of [parents].flat()) {
      const at =
        parent.startsWith(".") || isAbsolute(parent)
          ? resolve(dirname(path), parent)
          : above(dirname(path))
              .map((folder) => join(folder, "node_modules", parent))
              .find((one) => existsSync(one) || existsSync(`${one}.json`));
      const file = at && [at, `${at}.json`, join(at, "tsconfig.json")].find(isFile);
      if (file) readConfig(file);
    }
    const base = resolve(dirname(path), baseUrl ?? ".");
    if (baseUrl !== undefined) bases.add(base);
    for (const [name, targets] of Object.entries(paths)) {
      if (name === own || name.startsWith(`${own}/`)) unsure(path, `"${name}"`);
      for (const target of targets) {
        if (/node_modules[\\/]@statosphere[\\/]ui(?![\w-])/.test(target)) unsure(path, `"${target}"`);
        reach(join(base, "tsconfig.json"), target, `"${target}"`);
      }
    }
  };

  const readPackage = (path) => {
    const {
      imports = {},
      dependencies = {},
      devDependencies = {},
      peerDependencies = {},
      optionalDependencies = {},
    } = parse(readFileSync(path, "utf8"), nameOf(path));
    readUses(path, JSON.stringify(imports));
    const isInstalled = path.split(sep).includes("node_modules");
    const all = {
      ...(isInstalled ? {} : devDependencies),
      ...peerDependencies,
      ...optionalDependencies,
      ...dependencies,
    };
    for (const [name, version] of Object.entries(all)) {
      if (String(version).startsWith(`npm:${own}@`)) unsure(path, `"${name}": "${version}"`);
      findPackage(name, dirname(path));
    }
    return own in all;
  };

  const readFile = (path) => {
    if (read.has(path)) return;
    read.add(path);
    const text = readFileSync(path, "utf8");
    const isProse = prose.has(extname(path));
    if (text.includes(own) && !isProse) readUses(path, text);
    for (const [written, mark, to] of text.matchAll(imported)) {
      if (isProse && mark !== "`" && to.startsWith(own)) readUses(path, mark + to + mark);
      if (/^[.#/\\]/.test(to)) continue;
      if (!isProse) findPackage(to.split("/", to.startsWith("@") ? 2 : 1).join("/"), dirname(path));
      for (const base of bases)
        if (!open.test(to) && fileAt(join(base, to))) reach(join(base, "tsconfig.json"), `./${to}`, written);
    }
    if (!isProse) for (const [written, , to] of text.matchAll(near)) reach(path, to, written);
  };

  const listed = (folder, found = [], seen = new Set()) => {
    const at = realpathSync(folder);
    if (seen.has(at) || isIn(at, source)) return found;
    seen.add(at);
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      const path = join(folder, entry.name);
      if (entry.name === "node_modules" || entry.name === ".git" || (folder === root && entry.name === "dist"))
        continue;
      const kind = entry.isSymbolicLink() ? stat(path) : entry;
      if (kind?.isDirectory()) {
        if (entry.isSymbolicLink() && !isIn(realpathSync(path), project)) unsure(path, "its files in another project");
        listed(path, found, seen);
      } else if (kind?.isFile() && (code.has(extname(path)) || /^(?:[jt]sconfig.*|package)\.json$/.test(entry.name)))
        found.push(path);
    }
    return found;
  };

  const readFolder = (folder) => {
    if (read.has(folder)) return false;
    read.add(folder);
    const all = listed(folder);
    let names = false;
    for (const path of all) if (/^[jt]sconfig.*\.json$/.test(basename(path))) readConfig(path);
    for (const path of all) if (basename(path) === "package.json") names = readPackage(path) || names;
    for (const path of all) if (extname(path) !== ".json") readFile(path);
    return names;
  };

  if (existsSync(join(project, ".pnp.cjs"))) unsure(join(project, ".pnp.cjs"), "the packages");
  for (const folder of above(root).filter((one) => one !== root && isIn(one, project))) {
    if (isFile(join(folder, "tsconfig.json"))) readConfig(join(folder, "tsconfig.json"));
  }
  readFolder(root);
  const seen = new Set();
  const isDone = () => files.length === 0 && folders.length === 0 && seen.size === packages.size;
  while (!isDone()) {
    for (const folder of folders.splice(0)) readFolder(folder);
    for (const file of files.splice(0)) if (code.has(extname(file))) readFile(file);
    for (const at of packages) {
      if (seen.has(at)) continue;
      seen.add(at);
      if (at === dirname(source) || isIn(root, at)) continue;
      const before = uses.size;
      const isInstalled = at.split(sep).includes("node_modules");
      const names = isInstalled ? readPackage(join(at, "package.json")) : readFolder(at);
      if (!names || !isInstalled) continue;
      readFolder(at);
      if (
        uses.size === before &&
        !listed(at).some((path) => readFileSync(path, "utf8").search(/["'`]@statosphere\/ui\/(?!styles\/)/) >= 0)
      )
        unsure(join(at, "package.json"), `"${own}", and no file of it says which components`);
    }
  }
  if (uses.size === 0) throw new Unsure(`no file of ${basename(root)} imports a component`);
  return uses;
}

const plain = new Set(["--sourcemap", "--verbose"]);
const valued = new Set(["--config", "--report", "--level", "--emit"]);

const isStatosphere = (script) => {
  if (!isFile(script)) return false;
  const at = realpathSync(script);
  const manifest = above(dirname(at)).map((folder) => join(folder, "package.json")).find(isFile);
  if (!manifest) return false;
  const { name, bin = {} } = JSON.parse(readFileSync(manifest, "utf8"));
  return name === "statosphere" && Object.values(typeof bin === "string" ? { bin } : bin).some((path) => resolve(dirname(manifest), path) === at);
};

export function siteOf(argv, cwd) {
  const [, script = "", command, ...rest] = argv;
  if (command !== "build" || rest.some((flag) => /^--watch(?:=|$)/.test(flag)) || !isStatosphere(script)) return undefined;
  let config = "stato.config.ts";
  for (let i = 0; i < rest.length; i++) {
    if (plain.has(rest[i])) continue;
    const [flag, value] = rest[i].split(/=(.*)/s);
    if (!valued.has(flag)) throw new Unsure(`it does not know "${rest[i]}" of "stato build"`);
    const given = value ?? rest[++i];
    if (flag === "--config") config = given ?? config;
  }
  const path = resolve(cwd, config);
  if (!isFile(path)) throw new Unsure(`there is no ${config}`);
  return dirname(path);
}

export function sources(find, tell) {
  try {
    const site = find();
    if (!site) return everything;
    return [...closure(usedBy(site))].map((path) => ({ base: dirname(path), pattern: basename(path) }));
  } catch (error) {
    const reason = error instanceof Unsure ? error.message : `the files cannot be read (${error.message})`;
    tell(`${own}: the CSS has the styles of every component, because ${reason}.${error instanceof Unsure && error.message.includes(" has ") ? ` For those in use only, write each import in full, such as "${own}/button".` : ""}`.replaceAll("\n", " "));
    return everything;
  }
}

const kept = (globalThis[Symbol.for("@statosphere/ui/used")] ??= new Map());

const content = () => {
  const key = [source, process.cwd(), ...process.argv].join("\n");
  if (!kept.has(key)) kept.set(key, sources(() => siteOf(process.argv, process.cwd()), (line) => console.warn(line)));
  return kept.get(key);
};

export default {
  handler() {},
  get config() {
    return { content: content() };
  },
};
