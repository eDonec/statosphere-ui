import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { basename, dirname, join, relative, sep } from "node:path";
import { stylesheet } from "./highlight";
import { install, published } from "./install";
import { markdown } from "./markdown";
import { type Context, parse, type Source } from "./mdx";
import type { Page } from "./model";
import { navigation } from "./navigation";
import { parts } from "./parts";

interface Loaded {
  contents: string;
  loader: "js" | "css";
  resolveDir: string;
  watchFiles?: string[];
  watchDirs?: string[];
}

interface PluginBuild {
  onStart(callback: () => void): void;
  onResolve(options: { filter: RegExp }, callback: (args: { path: string }) => { path: string; namespace: string }): void;
  onLoad(options: { filter: RegExp; namespace: string }, callback: (args: { path: string }) => Promise<Loaded>): void;
}

export interface DocsOptions {
  site: string;
  docs: string;
  examples: readonly string[];
  source: (name: string) => string;
  strict?: boolean;
  fresh?: readonly string[];
}

interface Built {
  page: Page;
  files: string[];
  missing: string[];
}

const digest = (...texts: string[]) => createHash("sha256").update(texts.join("\0")).digest("hex").slice(0, 24);
const slash = (path: string) => path.split(sep).join("/");
const text = async (path: string) => (await readFile(path, "utf8")).replaceAll("\r\n", "\n");

const walk = async (folder: string, ending: string): Promise<string[]> => {
  const names = existsSync(folder) ? await readdir(folder, { recursive: true }) : [];
  return names.filter((name) => name.endsWith(ending)).map(slash).sort();
};

const slugOf = (file: string) =>
  file
    .replace(/\.mdx$/, "")
    .replace(/^\([^)]*\)\//, "")
    .replace(/(^|\/)index$/, "");

const checkLinks = (pages: readonly Page[]): string[] => {
  const byUrl = new Map(pages.map((page) => [page.url, page]));
  const problems = pages.flatMap((from) =>
    [...JSON.stringify(from.body).matchAll(/(?: href=\\"|"href":")((?:\/docs\/|#)[^"\\]*)/g)].flatMap(([, href = ""]) => {
      const [path = "", anchor] = href.split("#");
      const target = path === "" ? from : byUrl.get(path);
      if (!target) return path.includes(".") || path === "/docs/changelog/" ? [] : [`${from.url} links to ${href}, which is no page`];
      return anchor && !JSON.stringify(target.body).includes(`id=\\"${anchor}\\"`) ? [`${from.url} links to ${href}, which has no such heading`] : [];
    }),
  );
  return [...new Set(problems)];
};

const aliases: Record<string, string> = {
  "/components/": "/docs/components/",
  "/figma/": "/docs/figma/",
  "/sidebar/": "/docs/components/sidebar/",
  "/mcp/": "/docs/mcp/",
  "/new/": "/docs/new/",
  "/skills/": "/docs/skills/",
  "/cli/": "/docs/cli/",
  "/official/": "/docs/official/",
};
const renamed: Record<string, string> = { form: "/docs/forms/", sonner: "/docs/components/toast/" };

const moved: Record<string, readonly string[]> = {
  "/docs/installation/": ["vite", "react-router", "remix", "gatsby", "tanstack", "tanstack-router"].map((name) => `/docs/installation/${name}/`),
  "/docs/dark-mode/": ["next", "vite", "astro", "remix", "tanstack-start"].map((name) => `/docs/dark-mode/${name}/`),
  "/docs/rtl/": ["next", "vite", "start"].map((name) => `/docs/rtl/${name}/`),
  "/docs/forms/": ["next", "react-hook-form", "tanstack-form", "formisch"].map((name) => `/docs/forms/${name}/`),
};

export function docsRedirects(folder: string): Record<string, string> {
  const built = existsSync(join(folder, "components")) ? readdirSync(join(folder, "components")) : [];
  const own = built.filter((name) => name.endsWith(".mdx") && name !== "index.mdx").map((name) => name.slice(0, -".mdx".length));
  const exists = (address: string) => existsSync(join(folder, `${address.slice("/docs/".length, -1)}.mdx`)) || existsSync(join(folder, address.slice("/docs/".length), "index.mdx")) || existsSync(join(folder, "(root)", `${address.slice("/docs/".length, -1)}.mdx`));
  const spellings = (name: string) => ["base/", "radix/", "aria/"].map((base) => `/docs/components/${base}${name}/`);
  const slugs = readdirSync(folder, { recursive: true, encoding: "utf8" }).filter((name) => name.endsWith(".mdx")).map((name) => slugOf(slash(name)));
  return Object.fromEntries([
    ...slugs.map((slug) => (slug ? [`/llm/${slug}/`, `/docs/${slug}.md`] : ["/llm/", "/docs.md"])),
    ...Object.entries(aliases),
    ...Object.entries(moved).flatMap(([to, from]) => from.map((old) => [old, to])),
    ...own.flatMap((name) => [...spellings(name), `/docs/primitives/${name}/`].map((from) => [from, `/docs/components/${name}/`])),
    ...Object.entries(renamed).flatMap(([name, to]) => [`/docs/components/${name}/`, ...spellings(name)].map((from) => [from, to])),
  ].filter(([, to]) => (to as string).endsWith(".md") || exists(to as string)));
}

export function docs({ site, docs: folder, examples: places, source, strict = true, fresh = [] }: DocsOptions) {
  const root = process.cwd();
  const cache = join(root, "node_modules", ".cache", "docs-engine");
  const engine = join(root, "docs-engine");
  const content = join(root, folder);

  const exampleFiles = (): Map<string, string> => {
    const found = new Map<string, string>();
    for (const place of places) {
      for (const file of readdirSync(join(root, place), { recursive: true, encoding: "utf8" }).filter((name) => name.endsWith(".tsx")).sort()) {
        const name = basename(file, ".tsx");
        const path = join(root, place, file);
        if (found.has(name)) throw new Error(`Two examples are called ${name}: ${found.get(name)} and ${path}`);
        found.set(name, path);
      }
    }
    return found;
  };

  const writeExamples = (): void => {
    const file = join(engine, "examples.generated.ts");
    const found = [...exampleFiles()].sort(([a], [b]) => (a < b ? -1 : 1));
    const imports = found.map(([, path], index) => `import e${index} from ${JSON.stringify(slash(relative(engine, path)).replace(/\.tsx$/, ""))};`);
    const entries = found.map(([name], index) => `  ${JSON.stringify(name)}: e${index},`);
    const next = `${imports.join("\n")}\n\nexport const examples: Readonly<Record<string, () => JSX.Element | Promise<JSX.Element>>> = {\n${entries.join("\n")}\n};\n`;
    if (!existsSync(file) || readFileSync(file, "utf8") !== next) writeFileSync(file, next);
  };
  writeExamples();

  const build = async (file: string, stamp: string, examples: ReadonlyMap<string, string>): Promise<Built> => {
    const raw = await text(join(content, file));
    const stored = join(cache, `${digest(file)}.json`);
    const keyOf = async (files: readonly string[]) => digest(stamp, raw, ...(await Promise.all(files.map(text))));
    try {
      const { key, built } = JSON.parse(await readFile(stored, "utf8")) as { key: string; built: Built };
      if (built.missing.length === 0 && key === (await keyOf(built.files))) return built;
    } catch {}

    const files = new Set<string>();
    const missing = new Set<string>();
    const load = async (path: string): Promise<Source> => {
      files.add(path);
      return { code: await text(path), file: slash(relative(root, path)) };
    };
    const context: Context = {
      file,
      site,
      parts,
      example: (name) => {
        const path = examples.get(name);
        if (path) return load(path);
        missing.add(name);
        return Promise.resolve(undefined);
      },
      source: ({ name, src }) => {
        const path = join(root, src ?? source(name ?? ""));
        if (existsSync(path)) return load(path).then((found) => (name ? { ...found, code: published(found.code) } : found));
        missing.add(slash(relative(root, path)));
        return Promise.resolve(undefined);
      },
    };
    const slug = slugOf(file);
    const full = await install(raw, context);
    const page: Page = { slug, url: slug ? `/docs/${slug}/` : "/docs/", ...(await parse(full, context)), markdown: await markdown(full, context) };
    const built = { page, files: [...files], missing: [...missing] };
    await writeFile(stored, JSON.stringify({ key: await keyOf(built.files), built }));
    return built;
  };

  const contentModule = async (): Promise<Loaded> => {
    await mkdir(cache, { recursive: true });
    const [files, orders, examples, stamp] = await Promise.all([
      walk(content, ".mdx"),
      walk(content, "meta.json"),
      exampleFiles(),
      walk(engine, ".ts").then(async (names) => digest(site, ...(await Promise.all(names.filter((name) => !name.endsWith(".generated.ts")).map((name) => text(join(engine, name))))))),
    ]);
    const built = await Promise.all(files.map((file) => build(file, stamp, examples)));
    const pages = built.map(({ page }) => page);
    const problems = [...checkLinks(pages), ...built.flatMap(({ page, missing }) => missing.map((name) => `${page.url} shows ${name}, which does not exist`))];
    if (strict && problems.length > 0) throw new Error(`The documentation has ${problems.length} problems:\n${problems.join("\n")}`);
    await writeFile(join(cache, "problems.txt"), problems.join("\n"));
    const groups = await navigation(content, pages, new Set(fresh));
    const own = [...files, ...orders].map((file) => join(content, file));
    return {
      contents: `export const pages = ${JSON.stringify(pages)};\nexport const groups = ${JSON.stringify(groups)};`,
      loader: "js",
      resolveDir: root,
      watchFiles: [...own, ...new Set(built.flatMap(({ files }) => files))],
      watchDirs: [...new Set([content, ...own.map(dirname), ...places.map((place) => join(root, place))])],
    };
  };

  return {
    name: "docs",
    setup(build: PluginBuild) {
      build.onStart(writeExamples);
      build.onResolve({ filter: /^docs:/ }, ({ path }) => ({ path: path.slice("docs:".length), namespace: "docs" }));
      build.onLoad({ filter: /^palette\.css$/, namespace: "docs" }, async () => ({ contents: await stylesheet(), loader: "css", resolveDir: root }));
      build.onLoad({ filter: /^content$/, namespace: "docs" }, contentModule);
    },
  };
}
