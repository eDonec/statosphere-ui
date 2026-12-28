const installed = (specifier: string): string => {
  if (specifier.startsWith(".")) return specifier.replace(/^.*\//, "@/components/");
  if (specifier === "@statosphere/ui/lib/cn") return "@/lib/utils";
  if (specifier === "@statosphere/ui/slot") return "@/lib/slot";
  if (specifier.startsWith("@statosphere/ui/icons")) return specifier;
  if (/^@statosphere\/ui\/(lib|hooks)\//.test(specifier)) return specifier.replace("@statosphere/ui/", "@/");
  return specifier.replace(/^@statosphere\/ui\//, "@/components/ui/");
};

const drawn = (code: string): string => {
  const names = new Set<string>();
  const next = code.replace(/<Icon\b([^>]*?)\/>/g, (_, attributes: string) => {
    const name = /lucide="(\w+)"/.exec(attributes)?.[1] ?? "";
    names.add(name);
    const rest = attributes.replace(/\s*\b(?:lucide|tabler|hugeicons|phosphor|remixicon)="\w+"/g, "").trim().replace(/\s+/g, " ");
    return `<${name}${rest ? ` ${rest}` : ""} />`;
  });
  return next.replace(/import \{ Icon \} from "@statosphere\/ui\/icons"/, `import { ${[...names].sort().join(", ")} } from "@statosphere/ui/icons/lucide"`);
};

export const asInstalled = (code: string): string =>
  drawn(code.replaceAll("\r\n", "\n"))
    .replace(/(from |import )"((?:@statosphere\/ui\/|\.)[^"]*)"/g, (_, before: string, specifier: string) => `${before}"${installed(specifier)}"`)
    .trimEnd();
