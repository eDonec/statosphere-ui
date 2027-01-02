import cli from "../../package.json" with { type: "json" };
import type { Registry, RegistryItem } from "../../src/schema/schema.ts";
import { type BlockSource, getItemName, type SourceFile } from "./source.ts";

const PARTS_OF_CHART = /^(?:ui\/charts|lib\/chart)\//;

const NEEDS_STYLES_OF_THIS_VERSION: Record<string, string[]> = {
  chart: [`${cli.name}@^${cli.version}`],
};

export interface SourceItem {
  item: RegistryItem;
  files: SourceFile[];
}

const LINKS = {
  docs: "https://ui.statosphere.dev/docs/components",
  examples: "https://github.com/eDonec/statosphere-ui/tree/master/apps/www/src/examples",
};

export function getComponentItems(files: Map<string, SourceFile>): SourceItem[] {
  const importers = new Map([...files.keys()].map((path) => [path, new Set<string>()]));
  for (const { path, imports } of files.values()) {
    for (const imported of imports) {
      importers.get(imported)!.add(path);
    }
  }

  const homes = new Map<string, string>();
  const homeOf = (path: string, seen: ReadonlySet<string> = new Set()): string => {
    const known = homes.get(path);
    if (known) {
      return known;
    }
    const home = findHome(path, new Set([...seen, path]));
    homes.set(path, home);
    return home;
  };
  const findHome = (path: string, seen: ReadonlySet<string>) => {
    const { type } = files.get(path)!;
    if (PARTS_OF_CHART.test(path) && files.has("ui/chart.tsx")) {
      return "ui/chart.tsx";
    }
    const name = getItemName(path);
    const namesake = [`ui/${name}.tsx`, `lib/${name}.ts`].find(
      (candidate) => candidate !== path && files.has(candidate),
    );
    if (type === "registry:ui" || type === "registry:hook" || path === "lib/utils.ts") {
      return path;
    }
    if (namesake) {
      return homeOf(namesake, seen);
    }
    const owners = new Set(
      [...importers.get(path)!].filter((importer) => !seen.has(importer)).map((importer) => homeOf(importer, seen)),
    );
    const [owner] = owners;
    return owners.size === 1 ? owner : path;
  };

  const groups = new Map<string, SourceFile[]>();
  for (const path of files.keys()) {
    const home = homeOf(path);
    groups.set(home, [...(groups.get(home) ?? []), files.get(path)!]);
  }
  const names = new Map<string, string>();
  return [...groups]
    .map(([home, parts]): SourceItem => {
      const name = getItemName(home);
      if (names.has(name)) {
        throw new Error(`${home}: the item "${name}" is already made from ${names.get(name)}.`);
      }
      names.set(name, home);
      const main = files.get(home)!;
      const ordered = [main, ...parts.filter((file) => file !== main)];
      return {
        files: ordered,
        item: {
          name,
          type: main.type as Exclude<RegistryItem["type"], "registry:base" | "registry:font">,
          ...getDependencies(ordered, name, homeOf),
          ...(NEEDS_STYLES_OF_THIS_VERSION[name] && { devDependencies: NEEDS_STYLES_OF_THIS_VERSION[name] }),
          files: ordered.map(
            ({ path, type, target }) =>
              ({ path, type, ...(target && { target }) }) as NonNullable<RegistryItem["files"]>[number],
          ),
          ...(main.type === "registry:ui" && {
            meta: { links: { docs: `${LINKS.docs}/${name}`, examples: LINKS.examples } },
          }),
        },
      };
    })
    .sort((a, b) => a.item.name.localeCompare(b.item.name));
}

export function getBlockItems(blocks: BlockSource[], components: SourceItem[]): SourceItem[] {
  const homes = new Map(components.flatMap(({ item, files }) => files.map(({ path }) => [path, item.name])));
  return blocks.map(({ files, name, ...details }) => {
    const own = new Set(files.map(({ path }) => path));
    return {
      files,
      item: {
        name,
        type: "registry:block",
        ...details,
        ...getDependencies(files, name, (path) => (own.has(path) ? name : homes.get(path)!)),
        files: files.map(
          ({ path, type, target }) =>
            ({ path, type, ...(target && { target }) }) as NonNullable<RegistryItem["files"]>[number],
        ),
      },
    };
  });
}

function getDependencies(files: SourceFile[], name: string, homeOf: (path: string) => string) {
  const dependencies = [...new Set(files.flatMap(({ packages }) => packages))].sort();
  const registryDependencies = [
    ...new Set(files.flatMap(({ imports }) => imports.map((path) => getItemName(homeOf(path))))),
  ]
    .filter((dependency) => dependency !== name)
    .sort();
  return {
    ...(dependencies.length > 0 && { dependencies }),
    ...(registryDependencies.length > 0 && { registryDependencies }),
  };
}

const STYLE = {
  type: "registry:style" as const,
  dependencies: ["cn", "@statosphere/ui"],
  devDependencies: ["tw-animate-css", "@statosphere/ui-cli"],
  registryDependencies: ["utils"],
  css: {
    '@import "tw-animate-css"': {},
    '@import "@statosphere/ui-cli/tailwind.css"': {},
    "@layer base": {
      "*": { "@apply border-border outline-ring/50": {} },
      body: { "@apply bg-background text-foreground": {} },
    },
  },
  cssVars: {},
  files: [],
};

export const styleItems: RegistryItem[] = [
  { name: "index", ...STYLE },
  { name: "style", ...STYLE },
];

export const describe = (items: RegistryItem[]): Registry =>
  ({
    $schema: "https://ui.statosphere.dev/schema/registry.json",
    name: "statosphere/ui",
    homepage: "https://ui.statosphere.dev",
    items,
  }) as Registry;
