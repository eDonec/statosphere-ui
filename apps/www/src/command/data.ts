import { STYLES } from "@statosphere/ui/themes/styles";
import { colorPalettes } from "@statosphere/ui/themes/colors";
import { groups } from "docs:content";
import { registryPaths } from "../../docs-engine/registry";
import { block } from "../blocks-page/data";
import { blocks } from "../blocks/index";
import { navigation } from "../config";

export type Kind = "page" | "component" | "style" | "color" | "block" | "result";

export interface CommandItem {
  readonly label: string;
  readonly href?: string;
  readonly copy?: string;
  readonly note?: string;
  readonly icon?: string;
  readonly words?: string;
}

export interface CommandGroup {
  readonly heading: string;
  readonly kind: Kind;
  readonly items: readonly CommandItem[];
}

const capital = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);
const installable = new Set(registryPaths(/^styles\/nova\/(?<name>[^/]+)\.json$/).map(({ params }) => params.name));
const add = (name: string) => `npx @statosphere/ui-cli@latest add ${name}`;

const docs = groups.flatMap(({ title, pages }): CommandGroup[] => {
  const components = pages.filter(({ url }) => /^\/docs\/components\/./.test(url));
  const others = pages.filter((page) => !components.includes(page));
  return [
    { heading: title, kind: "page" as const, items: others.map(({ title: label, url: href }) => ({ label, href })) },
    {
      heading: title,
      kind: "component" as const,
      items: components.map(({ title: label, url: href }) => {
        const name = href.split("/").at(-2)!;
        return installable.has(name) ? { label, href, copy: add(name) } : { label, href };
      }),
    },
  ].filter(({ items }) => items.length > 0);
});

const described = async (): Promise<CommandItem[]> => {
  const known = await Promise.all(Object.keys(blocks).map(block));
  return known.map(({ name, description, categories }) => ({
    label: description,
    href: `/blocks/${categories[0]}/#${name}`,
    note: name,
    copy: add(name),
    words: `block ${name} ${categories.join(" ")}`,
  }));
};

export const commands = async (): Promise<readonly CommandGroup[]> => [
  { heading: "Pages", kind: "page", items: navigation.map(({ label, href }) => ({ label, href, words: "nav navigation" })) },
  {
    heading: "Styles",
    kind: "style",
    items: STYLES.map(({ name, title, description, path }) => ({ label: title, href: `/create/?style=${name}`, note: "Open style in Create", icon: path, words: `style preset ${description}` })),
  },
  ...docs,
  ...colorPalettes.map(
    ({ name, colors }): CommandGroup => ({
      heading: capital(name),
      kind: "color",
      items: colors.map(({ className, oklch }) => ({ label: className, copy: oklch, note: oklch, words: "color" })),
    }),
  ),
  { heading: "Blocks", kind: "block", items: await described() },
];
