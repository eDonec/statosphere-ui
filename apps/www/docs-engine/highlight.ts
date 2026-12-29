import { type BundledLanguage, bundledLanguages, createHighlighter, type Highlighter, type ThemedToken } from "shiki";

const themes = { light: "github-light-default", dark: "vesper", "source-light": "github-light", "source-dark": "github-dark" } as const;
const languages = ["tsx", "ts", "jsx", "js", "json", "jsonc", "css", "bash", "html", "astro", "diff", "toml", "yaml", "md", "mdx", "regex", "php", "blade", "vue", "svelte"];
const plain = new Set(["text", "txt", "plaintext", ""]);
const aliases: Record<string, string> = { typescript: "ts", javascript: "js", sh: "bash", shell: "bash", yml: "yaml", mdc: "md" };

export type Palette = "prose" | "source";

export interface HighlightOptions {
  code: string;
  language: string;
  palette?: Palette;
  lines?: ReadonlySet<number>;
  words?: readonly string[];
}

let highlighter: Promise<Highlighter> | undefined;
const load = () => {
  highlighter ??= createHighlighter({ themes: Object.values(themes), langs: languages.filter((name) => name in bundledLanguages) as BundledLanguage[] });
  return highlighter;
};

const colours = (of: Highlighter, theme: string): string[] => {
  const { settings, fg } = of.getTheme(theme);
  const all = new Set([fg.toLowerCase()]);
  for (const { settings: rule } of settings) if (rule?.foreground) all.add(rule.foreground.toLowerCase());
  return [...all].sort();
};

let sheets: Promise<Record<keyof typeof themes, Map<string, string>>> | undefined;
const names = () => {
  sheets ??= load().then((of) => {
    const entry = (theme: keyof typeof themes, prefix: string) => new Map(colours(of, themes[theme]).map((colour, index) => [colour, prefix + index.toString(36)]));
    return { light: entry("light", "l"), dark: entry("dark", "d"), "source-light": entry("source-light", "m"), "source-dark": entry("source-dark", "e") };
  });
  return sheets;
};

export const escape = (text: string): string => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

export async function stylesheet(): Promise<string> {
  const { light, dark, "source-light": sourceLight, "source-dark": sourceDark } = await names();
  const rules = [light, sourceLight].flatMap((sheet) => [...sheet].map(([colour, name]) => `.${name}{color:${colour}}`));
  const night = [dark, sourceDark].flatMap((sheet) => [...sheet].map(([colour, name]) => `.dark .${name}{color:${colour}}`));
  return `@layer components{${rules.join("")}${night.join("")}.ti{font-style:italic}.tb{font-weight:700}}`;
}

interface Piece {
  text: string;
  tag: string;
}

const ranges = (line: string, words: readonly string[]): [number, number][] => {
  const found: [number, number][] = [];
  for (const word of words) for (let at = line.indexOf(word); at >= 0; at = line.indexOf(word, at + word.length)) found.push([at, at + word.length]);
  return found.sort((a, b) => a[0] - b[0]).filter(([from], index, all) => index === 0 || from >= (all[index - 1]?.[1] ?? 0));
};

const span = ({ text, tag }: Piece): string => (tag && text.trim() ? `<span class="${tag}">${escape(text)}</span>` : escape(text));

const join = (pieces: readonly Piece[]): string => {
  const merged: Piece[] = [];
  for (const piece of pieces) {
    const last = merged.at(-1);
    if (last && (last.tag === piece.tag || piece.text.trim() === "")) last.text += piece.text;
    else if (last && last.text.trim() === "") merged[merged.length - 1] = { text: last.text + piece.text, tag: piece.tag };
    else merged.push({ ...piece });
  }
  return merged.map(span).join("");
};

const mark = (pieces: readonly Piece[], marks: readonly [number, number][]): string => {
  let html = "";
  let at = 0;
  let rest = [...pieces];
  const take = (until: number): Piece[] => {
    const taken: Piece[] = [];
    while (rest.length > 0 && at < until) {
      const [first, ...others] = rest as [Piece, ...Piece[]];
      const size = Math.min(first.text.length, until - at);
      taken.push({ text: first.text.slice(0, size), tag: first.tag });
      rest = size < first.text.length ? [{ text: first.text.slice(size), tag: first.tag }, ...others] : others;
      at += size;
    }
    return taken;
  };
  for (const [from, to] of marks) html += `${join(take(from))}<mark data-highlighted-chars>${join(take(to))}</mark>`;
  return html + join(take(Number.POSITIVE_INFINITY));
};

export async function highlight({ code, language, palette = "prose", lines = new Set(), words = [] }: HighlightOptions): Promise<string> {
  const name = aliases[language] ?? language;
  const sheet = await names();
  const [light, dark] = palette === "prose" ? ([sheet.light, sheet.dark] as const) : ([sheet["source-light"], sheet["source-dark"]] as const);
  const tag = (token: ThemedToken): string => {
    const style = token.htmlStyle ?? {};
    const day = light.get((style["color"] ?? "").toLowerCase());
    const night = dark.get((style["--shiki-dark"] ?? "").toLowerCase());
    return [day, night, style["font-style"] === "italic" && "ti", style["font-weight"] === "bold" && "tb"].filter(Boolean).join(" ");
  };
  const of = await load();
  if (!plain.has(name) && !of.getLoadedLanguages().includes(name)) throw new Error(`The language ${language} is not loaded for code blocks`);
  const rows: Piece[][] = plain.has(name)
    ? code.split("\n").map((text) => [{ text, tag: "" }])
    : of
        .codeToTokens(code, {
          tokenizeTimeLimit: 0,
          lang: name as BundledLanguage,
          themes: palette === "prose" ? { light: themes.light, dark: themes.dark } : { light: themes["source-light"], dark: themes["source-dark"] },
        })
        .tokens.map((row) => row.map((token) => ({ text: token.content, tag: tag(token) })));
  const { fg = "" } = of.getTheme(palette === "prose" ? themes.light : themes["source-light"]);
  const { fg: dim = "" } = of.getTheme(palette === "prose" ? themes.dark : themes["source-dark"]);
  const usual = [light.get(fg.toLowerCase()), dark.get(dim.toLowerCase())].join(" ");
  return rows
    .map((row, index) => {
      const shared = row.some((piece) => piece.tag === usual && piece.text.trim()) && row.every((piece) => piece.tag || !piece.text.trim());
      const pieces = shared ? row.map((piece) => (piece.tag === usual ? { ...piece, tag: "" } : piece)) : row;
      const marks = ranges(row.map(({ text }) => text).join(""), words);
      return `<span data-line${shared ? ` class="${usual}"` : ""}${lines.has(index + 1) ? " data-highlighted-line" : ""}>${mark(pieces, marks)}</span>`;
    })
    .join("\n");
}
