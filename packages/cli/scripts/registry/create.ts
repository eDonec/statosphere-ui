import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { tailwindColors } from "../../../ui/src/themes/tailwind-colors.ts";
import { iconLibraries } from "../../src/icons/libraries.ts";
import { DEFAULT_PRESETS } from "../../src/preset/defaults.ts";
import { STYLES } from "../../src/preset/design-system.ts";
import { fonts } from "../../src/preset/fonts.ts";
import { BASE_COLORS, THEMES } from "../../src/preset/themes.ts";
import { type RegistryItem, registryItemSchema } from "../../src/schema/schema.ts";
import { mergeClassTemplates } from "./classes.ts";
import { describe, getBlockItems, getComponentItems, type SourceItem, styleItems } from "./items.ts";
import { writeLooks } from "./looks.ts";
import { readBlocks, readCharts, readComponents } from "./source.ts";
import { readStyleMap } from "./styles.ts";

export interface RegistryOptions {
  components: string;
  blocks?: string;
  charts?: string;
  styles?: string[];
}

const ITEM_SCHEMA = "https://ui.statosphere.dev/schema/registry-item.json";

function transformer(folder: string, codeOf: (path: string) => string) {
  const sourceOf = once((path: string) => mergeClassTemplates(codeOf(path), path));
  const styleMapOf = once((style: string) =>
    readStyleMap(readFileSync(join(folder, "src/styles", `style-${style}.css`), "utf8")),
  );
  return { sourceOf, transform: (path: string, style: string) => writeLooks(sourceOf(path), styleMapOf(style)) };
}

export function readLooks(folder: string) {
  const sources = readComponents(folder);
  return { files: new Set(sources.keys()), ...transformer(folder, (path) => sources.get(path)!.code) };
}

export function createRegistry({ components: folder, blocks, charts, styles }: RegistryOptions) {
  const files = readComponents(folder);
  const componentItems = getComponentItems(files);
  const pages = [...(blocks ? readBlocks(blocks, files) : []), ...(charts ? readCharts(charts, files) : [])];
  const items = [...componentItems, ...getBlockItems(pages, componentItems)];
  const sources = new Map(items.flatMap((source) => source.files).map((file) => [file.path, file]));
  const { transform } = transformer(folder, (path) => sources.get(path)!.code);
  const contentOf = (path: string, style: string) =>
    sources.get(path)!.type === "registry:file" ? sources.get(path)!.code : transform(path, style);
  const written = new Map<string, () => string>();
  const put = (path: string, value: () => unknown) => written.set(path, () => `${JSON.stringify(value(), null, 2)}\n`);
  const fixed: RegistryItem[] = [...fonts, ...THEMES];

  for (const { name } of STYLES.filter((style) => !styles || styles.includes(style.name))) {
    put(`styles/${name}/registry.json`, () =>
      describe(
        [...styleItems, ...items.map((source) => withFiles(source, name)), ...fixed].map((item) =>
          withoutContent(registryItemSchema.parse(item)),
        ),
      ),
    );
    const putItem = (item: string, value: () => RegistryItem) =>
      put(`styles/${name}/${item}.json`, () => ({ $schema: ITEM_SCHEMA, ...registryItemSchema.parse(value()) }));
    for (const item of styleItems) {
      putItem(item.name, () => item);
    }
    for (const source of items) {
      putItem(source.item.name, () => withFiles(source, name, (path) => contentOf(path, name)));
    }
    for (const item of fixed) {
      putItem(item.name, () => item);
    }
  }

  put("styles/index.json", () => STYLES.map(({ name, title }) => ({ name, label: title })));
  put("index.json", () => componentItems.map(({ item }) => item).filter(({ type }) => type === "registry:ui"));
  put("registries.json", () => [
    {
      name: "@statosphere",
      homepage: "https://ui.statosphere.dev",
      url: "https://ui.statosphere.dev/r/styles/{style}/{name}.json",
      description: "Accessible, styled components for websites made with StatoSphere. Ported from shadcn/ui.",
    },
  ]);
  put("config.json", () => ({
    presets: Object.values(DEFAULT_PRESETS).map((preset) => ({
      name: preset.style,
      ...preset,
      base: "statosphere",
      item: "Item",
    })),
  }));
  put("icons/index.json", () =>
    Object.fromEntries(
      Object.keys(iconLibraries).map((library) => [
        library,
        Object.fromEntries(getIconNames(join(folder, "src/icons", `${library}.tsx`)).map((name) => [name, name])),
      ]),
    ),
  );
  for (const color of BASE_COLORS) {
    put(`colors/${color.name}.json`, () => getColor(color));
  }
  put("colors/index.json", () => ({
    inherit: "inherit",
    current: "currentColor",
    transparent: "transparent",
    black: channels({ hex: "#000000", rgb: "rgb(0,0,0)", hsl: "hsl(0,0%,0%)", oklch: "oklch(0.00,0.00,0)" }),
    white: channels({ hex: "#ffffff", rgb: "rgb(255,255,255)", hsl: "hsl(0,0%,100%)", oklch: "oklch(1.00,0.00,0)" }),
    ...Object.fromEntries(Object.entries(tailwindColors).map(([name, shades]) => [name, shades.map(channels)])),
  }));

  return { files: written, items: items.length };
}

function once<T>(make: (key: string) => T) {
  const made = new Map<string, T>();
  return (key: string): T => {
    if (!made.has(key)) {
      made.set(key, make(key));
    }
    return made.get(key)!;
  };
}

function withFiles({ item, files }: SourceItem, style: string, contentOf?: (path: string) => string): RegistryItem {
  return {
    ...item,
    files: files.map(({ path, type, target }) => ({
      path: `registry/${style}/${path}`,
      ...(contentOf && {
        content: contentOf(path).replaceAll("@/registry/{style}/", `@/registry/${style}/`),
      }),
      type,
      ...(target && { target }),
    })) as RegistryItem["files"],
  } as RegistryItem;
}

const withoutContent = (item: RegistryItem) =>
  ({ ...item, files: item.files?.map(({ content, ...file }) => file) }) as RegistryItem;

function getIconNames(file: string) {
  return existsSync(file)
    ? [...readFileSync(file, "utf8").matchAll(/^export (?:const|function) (\w+)/gm)].map(([, name]) => name)
    : [];
}

interface Shade {
  scale?: number;
  hex: string;
  rgb: string;
  hsl: string;
  oklch: string;
}

function channels(shade: Shade) {
  const inside = (value: string) => value.slice(value.indexOf("(") + 1, -1).replaceAll(",", " ");
  return { ...shade, rgbChannel: inside(shade.rgb), hslChannel: inside(shade.hsl) };
}

function getColor(color: (typeof BASE_COLORS)[number]) {
  const light: Record<string, string> = color.cssVars?.light ?? {};
  const dark: Record<string, string> = color.cssVars?.dark ?? {};
  const names = Object.keys(light).filter((name) => !name.startsWith("sidebar"));
  const lines = (values: Record<string, string>) =>
    names
      .filter((name) => values[name])
      .map((name) => `    --${name}: ${values[name]};`)
      .join("\n");
  const directives = "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n";
  return {
    inlineColors: { light, dark },
    cssVars: { light, dark },
    cssVarsV4: color.cssVars,
    inlineColorsTemplate: `${directives}  `,
    cssVarsTemplate: `${directives}\n@layer base {\n  :root {\n${lines(light)}\n  }\n\n  .dark {\n${lines(dark)}\n  }\n}\n\n@layer base {\n  * {\n    @apply border-border;\n  }\n  body {\n    @apply bg-background text-foreground;\n  }\n}`,
  };
}
