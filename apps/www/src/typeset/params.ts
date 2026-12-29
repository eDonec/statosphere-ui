import { PRESET_FONTS } from "../../../../packages/cli/src/preset/preset";

const displayFonts: readonly string[] = ["instrument-serif", "eb-garamond", "playfair-display"];

export const fonts = PRESET_FONTS.filter((font) => !displayFonts.includes(font));

export const sizes = [
  { value: "14", label: "14px" },
  { value: "15", label: "15px" },
  { value: "16", label: "16px" },
  { value: "18", label: "18px" },
] as const;

export const leadings = [
  { value: "1.6", label: "Tight (1.6)" },
  { value: "1.75", label: "Regular (1.75)" },
  { value: "1.9", label: "Loose (1.9)" },
] as const;

export const flows = [
  { value: "1em", label: "Compact (1em)" },
  { value: "1.25em", label: "Regular (1.25em)" },
  { value: "2em", label: "Airy (2em)" },
] as const;

export const measures = [
  { value: "60", label: "60ch", width: "28em" },
  { value: "70", label: "70ch", width: "33em" },
  { value: "80", label: "80ch", width: "37em" },
  { value: "90", label: "90ch", width: "42em" },
] as const;

export const contents = [
  { value: "docs", label: "Docs" },
  { value: "chat", label: "Chat" },
  { value: "article", label: "Article" },
  { value: "changelog", label: "Changelog" },
  { value: "notes", label: "Notes" },
] as const;

const valuesOf = (options: readonly { value: string }[]): readonly string[] => options.map(({ value }) => value);

const known = {
  body: fonts as readonly string[],
  heading: ["inherit", ...fonts],
  mono: fonts as readonly string[],
  scale: valuesOf(sizes),
  measure: valuesOf(measures),
  flow: valuesOf(flows),
  leading: valuesOf(leadings),
  item: valuesOf(contents),
};

export type Param = keyof typeof known;
export type Params = Readonly<Record<Param, string>>;

export const DEFAULTS: Params = { body: "geist", heading: "inherit", mono: "geist-mono", scale: "15", measure: "80", flow: "1.25em", leading: "1.75", item: "docs" };

const names = Object.keys(DEFAULTS) as Param[];

export const isKnown = (param: Param, value: string | null): value is string => value !== null && known[param].includes(value);

export function readParams(search: string): Params {
  const given = new URLSearchParams(search);
  return Object.fromEntries(names.map((name) => [name, isKnown(name, given.get(name)) ? given.get(name) : DEFAULTS[name]])) as Params;
}

export function searchOf(params: Params): string {
  const changed = names.filter((name) => params[name] !== DEFAULTS[name]).map((name) => [name, params[name]]);
  return changed.length ? `?${new URLSearchParams(changed)}` : "";
}

export const widthOf = (measure: string): string => measures.find(({ value }) => value === measure)!.width;

const any = <Item>(items: readonly Item[]): Item => items[Math.floor(Math.random() * items.length)]!;

export function shuffled(params: Params, locks: readonly Param[]): Params {
  const mono = fonts.filter((font) => font.endsWith("mono"));
  const prose = fonts.filter((font) => !font.endsWith("mono"));
  const next: Params = {
    body: any(prose),
    heading: any(["inherit", ...prose]),
    mono: any(mono),
    scale: any(sizes).value,
    measure: any(measures).value,
    leading: any(leadings).value,
    flow: any(flows).value,
    item: params.item,
  };
  return { ...next, ...Object.fromEntries(locks.map((lock) => [lock, params[lock]])) };
}
