import { existsSync, readFileSync, rmSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { iconLibraries } from "../../src/icons/libraries.ts";
import { DEFAULT_PRESETS } from "../../src/preset/defaults.ts";
import { STYLES } from "../../src/preset/design-system.ts";
import { fonts } from "../../src/preset/fonts.ts";
import { BASE_COLORS, THEMES } from "../../src/preset/themes.ts";
import { type RegistryItem, registryItemSchema } from "../../src/schema/schema.ts";
import type { StyleMap } from "../../src/styles/create-style-map.ts";
import { transformStyleMap } from "../../src/styles/transform-style-map.ts";
import { mergeClassTemplates } from "./classes.ts";
import { describe, getBlockItems, getComponentItems, type SourceItem, styleItems } from "./items.ts";
import { readBlocks, readComponents } from "./source.ts";
import { readStyleMap } from "./styles.ts";

export interface BuildRegistryOptions {
  components: string;
  blocks?: string;
  output: string;
  styles?: string[];
}

const ITEM_SCHEMA = "https://ui.statosphere.dev/schema/registry-item.json";

export async function buildRegistry({ components: folder, blocks, output, styles }: BuildRegistryOptions) {
  const files = readComponents(folder);
  const componentItems = getComponentItems(files);
  const items = [...componentItems, ...(blocks ? getBlockItems(readBlocks(blocks, files), componentItems) : [])];
  const merged = new Map(
    items.flatMap((source) => source.files).map((file) => [file.path, mergeClassTemplates(file.code, file.path)]),
  );
  const written = new Map<string, string>();
  const put = (path: string, value: unknown) =>
    written.set(path, typeof value === "string" ? value : `${JSON.stringify(value, null, 2)}\n`);

  for (const { name } of STYLES.filter((style) => !styles || styles.includes(style.name))) {
    const styleMap = readStyleMap(readFileSync(join(folder, "src/styles", `style-${name}.css`), "utf8"));
    const styled = items.map((source) => withContent(source, name, merged, styleMap));
    const all = [...styleItems, ...styled, ...fonts, ...THEMES].map((item) => registryItemSchema.parse(item));
    put(`styles/${name}/registry.json`, describe(all.map(withoutContent)));
    for (const item of all) {
      put(`styles/${name}/${item.name}.json`, { $schema: ITEM_SCHEMA, ...item });
    }
  }

  put(
    "styles/index.json",
    STYLES.map(({ name, title }) => ({ name, label: title })),
  );
  put(
    "index.json",
    componentItems.map(({ item }) => item).filter(({ type }) => type === "registry:ui"),
  );
  put("registries.json", [
    {
      name: "@statosphere",
      homepage: "https://ui.statosphere.dev",
      url: "https://ui.statosphere.dev/r/styles/{style}/{name}.json",
      description: "The components of shadcn/ui, ported to StatoSphere.",
    },
  ]);
  put("config.json", {
    presets: Object.values(DEFAULT_PRESETS).map((preset) => ({
      name: preset.style,
      ...preset,
      base: "statosphere",
      item: "Item",
    })),
  });
  put(
    "icons/index.json",
    Object.fromEntries(
      Object.keys(iconLibraries).map((library) => [
        library,
        Object.fromEntries(getIconNames(join(folder, "src/icons", `${library}.tsx`)).map((name) => [name, name])),
      ]),
    ),
  );
  for (const color of BASE_COLORS) {
    put(`colors/${color.name}.json`, getColor(color));
  }
  const { tailwindColors } = (await import(
    new URL("../../../ui/src/themes/tailwind-colors.ts", import.meta.url).href
  )) as {
    tailwindColors: Record<string, readonly Shade[]>;
  };
  put("colors/index.json", {
    inherit: "inherit",
    current: "currentColor",
    transparent: "transparent",
    black: channels({ hex: "#000000", rgb: "rgb(0,0,0)", hsl: "hsl(0,0%,0%)", oklch: "oklch(0.00,0.00,0)" }),
    white: channels({ hex: "#ffffff", rgb: "rgb(255,255,255)", hsl: "hsl(0,0%,100%)", oklch: "oklch(1.00,0.00,0)" }),
    ...Object.fromEntries(Object.entries(tailwindColors).map(([name, shades]) => [name, shades.map(channels)])),
  });

  if (!styles) {
    for (const entry of ["styles", "colors", "icons"]) {
      rmSync(join(output, entry), { recursive: true, force: true });
    }
  }
  for (const [path, content] of written) {
    const file = join(output, path);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, content);
  }
  return { files: written.size, items: items.length };
}

function withContent(
  { item, files }: SourceItem,
  style: string,
  merged: Map<string, string>,
  styleMap: StyleMap,
): RegistryItem {
  return {
    ...item,
    files: files.map(({ path, type, target }) => ({
      path: `registry/${style}/${path}`,
      content: dropUnstyled(transformStyleMap(merged.get(path)!, styleMap)).replaceAll(
        "@/registry/{style}/",
        `@/registry/${style}/`,
      ),
      type,
      ...(target && { target }),
    })) as RegistryItem["files"],
  } as RegistryItem;
}

const KEPT_MARKER = /^cn-(?:menu-target|menu-translucent|logical-sides|rtl-flip|font-heading|check-\w+)$/;

const dropUnstyled = (code: string) =>
  code.replace(/(["'`\s])cn-[a-z0-9-]+( ?)/g, (marker, before: string, after: string) =>
    KEPT_MARKER.test(marker.slice(1).trim()) ? marker : before === " " ? after : before,
  );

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

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL("../../../../", import.meta.url));
  const { values } = parseArgs({
    options: {
      components: { type: "string", default: join(root, "packages/ui") },
      blocks: { type: "string", default: join(root, "apps/www/src/blocks") },
      output: { type: "string", short: "o", default: join(root, "apps/www/public/r") },
      style: { type: "string", multiple: true },
    },
  });
  const result = await buildRegistry({
    components: resolve(values.components),
    blocks: resolve(values.blocks),
    output: resolve(values.output),
    styles: values.style,
  });
  console.log(`${result.items} items, ${result.files} files in ${values.output}`);
}
