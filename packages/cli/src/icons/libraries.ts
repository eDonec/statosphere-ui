const ICONS_PACKAGE = "@statosphere/ui";

function library<const Name extends string>(name: Name, title: string) {
  const module = `${ICONS_PACKAGE}/icons/${name}` as const;
  return {
    name,
    title,
    packages: [ICONS_PACKAGE],
    import: `import { ICON } from '${module}'`,
    usage: "<ICON />",
    export: module,
  };
}

export const iconLibraries = {
  lucide: library("lucide", "Lucide"),
  tabler: library("tabler", "Tabler Icons"),
  hugeicons: library("hugeicons", "HugeIcons"),
  phosphor: library("phosphor", "Phosphor Icons"),
  remixicon: library("remixicon", "Remix Icon"),
};

export type IconLibraries = typeof iconLibraries;

export type IconLibrary = IconLibraries[keyof IconLibraries];

export type IconLibraryName = keyof IconLibraries;
