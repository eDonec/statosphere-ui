import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, posix, relative } from "node:path";
import { applyEdits, type TextEdit } from "../../src/codemod/edits.ts";
import { getDescendants, isCallExpression, parseModule } from "../../src/codemod/parse.ts";
import { types as t } from "../../src/codemod/types.ts";
import { type FileType, mergeableDependencies } from "./types.ts";

export interface SourceFile {
  path: string;
  type: FileType;
  code: string;
  imports: string[];
  packages: string[];
  target?: string;
}

const KINDS: { from: string; to: string; type: FileType }[] = [
  { from: "ui", to: "ui", type: "registry:ui" },
  { from: "charts", to: "ui/charts", type: "registry:ui" },
  { from: "lib", to: "lib", type: "registry:lib" },
  { from: "hooks", to: "hooks", type: "registry:hook" },
  { from: "behaviours", to: "lib", type: "registry:lib" },
];
const PACKAGE = "@statosphere/ui";
const ICON_PLACEHOLDER = "@/registry/icons/icon-placeholder";
const PROVIDED_BY_CLI = new Set(["icons", "icons/icon", "lib/icon-library", "lib/menu-color"]);
const SOURCE = /\.tsx?$/;

const listFiles = (folder: string): string[] =>
  statSync(folder, { throwIfNoEntry: false })?.isDirectory()
    ? readdirSync(folder, { recursive: true, encoding: "utf8" })
        .map((file) => file.replaceAll("\\", "/"))
        .filter((file) => SOURCE.test(file))
        .sort()
    : [];

const moduleOf = (path: string) => path.replace(SOURCE, "");

const publicPath = (path: string) => (path === "lib/cn.ts" ? "lib/utils.ts" : path);

export function readComponents(folder: string) {
  const files = new Map<string, SourceFile>();
  const sources = KINDS.flatMap(({ from, to, type }) =>
    listFiles(join(folder, "src", from)).map((file) => ({
      type,
      source: `${from}/${file}`,
      path: publicPath(`${to}/${file}`),
    })),
  );
  const modules = new Set(sources.filter(({ source, path }) => source === path).map(({ path }) => moduleOf(path)));
  for (const entry of sources) {
    if (entry.source.startsWith("behaviours/") && modules.has(moduleOf(entry.path))) {
      entry.path = entry.path.replace(SOURCE, "-behaviour$&");
    }
  }
  const paths = new Map(sources.map(({ source, path }) => [source, path]));
  const written = new Set<string>();
  for (const { source, path, type } of sources) {
    if (written.has(moduleOf(path))) {
      throw new Error(`${source}: two sources would be imported as ${moduleOf(path)}.`);
    }
    written.add(moduleOf(path));
    if (PROVIDED_BY_CLI.has(source.replace(SOURCE, ""))) {
      continue;
    }
    files.set(path, readSource(join(folder, "src", source), { source, path, type, paths }));
  }
  return files;
}

export interface BlockSource {
  name: string;
  description?: string;
  title?: string;
  categories?: string[];
  files: SourceFile[];
}

export function readBlocks(folder: string, components: Map<string, SourceFile>): BlockSource[] {
  if (!statSync(folder, { throwIfNoEntry: false })?.isDirectory()) {
    return [];
  }
  const paths = new Map([
    ...[...components.keys()].map((path) => [path, path] as const),
    ["lib/cn.ts", publicPath("lib/cn.ts")],
  ]);
  return readdirSync(folder, { withFileTypes: true })
    .filter(
      (entry) => entry.isDirectory() && statSync(join(folder, entry.name, "block.json"), { throwIfNoEntry: false }),
    )
    .map(({ name }) => {
      const { page = name, ...details } = JSON.parse(readFileSync(join(folder, name, "block.json"), "utf8")) as Omit<
        BlockSource,
        "name" | "files"
      > & { page?: string };
      const sources = listFiles(join(folder, name));
      const own = new Map([
        ...paths,
        ...sources.map((file) => [`blocks/${name}/${file}`, `blocks/${name}/${file}`] as const),
      ]);
      const files = sources.map((file): SourceFile => {
        const source = `blocks/${name}/${file}`;
        const isPage = file === "page.tsx";
        const type = isPage
          ? "registry:page"
          : file.startsWith("lib/")
            ? "registry:lib"
            : file.startsWith("hooks/")
              ? "registry:hook"
              : "registry:component";
        return {
          ...readSource(join(folder, name, file), { source, path: source, type, paths: own }),
          ...(isPage && { target: `app/${page}/page.tsx` }),
        };
      });
      return { name, ...details, files: [...files, ...readPictures(join(folder, "../../public"), files)] };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

const PICTURE = /"\/([\w/-]+\.svg)"/g;

function readPictures(folder: string, files: SourceFile[]): SourceFile[] {
  return [...new Set(files.flatMap(({ code }) => [...code.matchAll(PICTURE)].map(([, name]) => name)))]
    .filter((name) => existsSync(join(folder, name)))
    .sort()
    .map((name) => ({
      path: `public/${name}`,
      type: "registry:file",
      target: `~/public/${name}`,
      code: readFileSync(join(folder, name), "utf8"),
      imports: [],
      packages: [],
    }));
}

export function readCharts(folder: string, components: Map<string, SourceFile>): BlockSource[] {
  const paths = new Map([...components.keys()].map((path) => [path, path]));
  return listFiles(folder)
    .filter((file) => file.startsWith("chart-"))
    .map((file) => {
      const path = `charts/${file}`;
      const chart = readSource(join(folder, file), { source: path, path, type: "registry:block", paths });
      const name = moduleOf(file);
      return {
        name,
        description: /<CardTitle[^>]*>([^<{]+)</.exec(chart.code)?.[1].trim(),
        categories: ["charts", `charts-${name.split("-")[1]}`],
        files: [chart],
      };
    });
}

const withoutMenuColor = (code: string) =>
  code
    .replace(/^import \{ colored, MenuColor \} from "[^"]*";\n/m, "")
    .replaceAll("  const color = $use(MenuColor);\n", "")
    .replaceAll(/\bcolored\((\s*)color,\s*/g, "cn($1");

function readSource(
  file: string,
  { source, path, type, paths }: { source: string; path: string; type: FileType; paths: Map<string, string> },
): SourceFile {
  const code = withoutMenuColor(readFileSync(file, "utf8").replaceAll("\r\n", "\n"));
  const imports = new Set<string>();
  const packages = new Set<string>();
  const edits: TextEdit[] = [];
  const tree = parseModule(code);

  for (const literal of getSpecifiers(tree)) {
    const specifier = literal.value;
    const isRelative = specifier.startsWith(".");
    const inPackage = specifier === PACKAGE || specifier.startsWith(`${PACKAGE}/`);
    if (!isRelative && !inPackage) {
      if (!specifier.startsWith("node:")) {
        packages.add(getPackageName(specifier));
      }
      continue;
    }
    const wanted = isRelative
      ? posix.join(posix.dirname(source), specifier)
      : getExportedPath(specifier.slice(PACKAGE.length + 1));
    if (PROVIDED_BY_CLI.has(wanted)) {
      edits.push({ start: literal.start! + 1, end: literal.end! - 1, text: ICON_PLACEHOLDER });
      continue;
    }
    if (wanted.startsWith("icons/") || wanted.startsWith("styles/")) {
      packages.add(PACKAGE);
      edits.push({ start: literal.start! + 1, end: literal.end! - 1, text: `${PACKAGE}/${wanted}` });
      continue;
    }
    const resolved = ["", ".ts", ".tsx", ".client.ts", "/index.ts"]
      .map((extension) => `${wanted}${extension}`)
      .find((name) => paths.has(name));
    if (!resolved) {
      throw new Error(`${relative(process.cwd(), file)}: "${specifier}" is not a file the registry can give.`);
    }
    const target = paths.get(resolved)!;
    imports.add(target);
    edits.push({
      start: literal.start! + 1,
      end: literal.end! - 1,
      text: `@/registry/{style}/${target.replace(/(?:\/index)?\.tsx?$/, "")}`,
    });
  }

  const icons = getDescendants(tree, t.isImportSpecifier).filter(({ local }) => local.name === "Icon");
  for (const { openingElement } of icons.length > 0 ? getDescendants(tree, t.isJSXElement) : []) {
    if (
      openingElement.name.type === "JSXIdentifier" &&
      openingElement.name.name === "Icon" &&
      openingElement.selfClosing
    ) {
      edits.push({ start: openingElement.name.start!, end: openingElement.name.end!, text: "IconPlaceholder" });
    }
  }
  for (const specifier of icons) {
    if (specifier.start === specifier.local.start) {
      edits.push({ start: specifier.start!, end: specifier.end!, text: "IconPlaceholder" });
    }
  }

  const nested = /^(ui|lib)\/.+\//.exec(path);
  return {
    path,
    type,
    ...(nested && { target: `@${path}` }),
    code: applyEdits(code, edits),
    imports: [...imports].sort(),
    packages: [...packages].filter(mergeableDependencies).sort(),
  };
}

function getSpecifiers(tree: t.File) {
  const specifiers = tree.program.body.flatMap((statement) =>
    (statement.type === "ImportDeclaration" ||
      statement.type === "ExportNamedDeclaration" ||
      statement.type === "ExportAllDeclaration") &&
    statement.source
      ? [statement.source]
      : [],
  );
  const dynamic = getDescendants(tree, isCallExpression).flatMap(({ callee, arguments: [argument] }) =>
    callee.type === "Import" && argument?.type === "StringLiteral" ? [argument] : [],
  );
  return [...specifiers, ...dynamic];
}

function getExportedPath(path: string) {
  if (path === "slot") {
    return "lib/slot";
  }
  return /^(?:lib|hooks|icons|behaviours)(?:\/|$)/.test(path) ? path.replace(/^behaviours\//, "lib/") : `ui/${path}`;
}

function getPackageName(specifier: string) {
  return specifier.split("/", specifier.startsWith("@") ? 2 : 1).join("/");
}

export const getItemName = (path: string) =>
  basename(path)
    .replace(SOURCE, "")
    .replace(/\.client$/, "");
