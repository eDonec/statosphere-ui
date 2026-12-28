import { exists, read } from "./source.ts";

const docs = ".reference/libs/base-ui/docs/src/app/(docs)/react/components";

const tables = (page: string): Record<string, Record<string, string>> => {
  const path = `${docs}/${page}/types.md`;
  if (!exists(path)) return {};
  const found: Record<string, Record<string, string>> = {};
  let part = "";
  for (const line of read(path).split("\n")) {
    const title = /^\*\*(\w+) Props:\*\*/.exec(line);
    if (title) part = title[1]!;
    else if (/^#|^\*\*/.test(line)) part = "";
    else if (part && line.startsWith("| ")) {
      const [name, type] = line
        .replaceAll("\\|", "\u0001")
        .split("|")
        .slice(1, 3)
        .map((cell) => cell.trim().replaceAll("\u0001", "|"));
      if (name && name !== "Prop" && !name.startsWith(":")) (found[part] ??= {})[name.replaceAll(/[`\\*]/g, "")] = (type ?? "").replaceAll("`", "");
    }
  }
  return found;
};

const cache = new Map<string, Record<string, Record<string, string>>>();

export function propsOf(page: string, part: string): Record<string, string> {
  if (!cache.has(page)) cache.set(page, tables(page));
  return cache.get(page)?.[part] ?? {};
}
