import { shadcn, today, versions } from "./conditions.ts";
import { example, ownOnly, ported } from "./examples.ts";
import { page, siteStyle, sources, style } from "./ours.ts";
import { fullPackageStyle, packageStyle } from "./package.ts";
import { buildSite } from "./site.ts";
import { add, minus, none, type Size, sizeOf, withoutScripts, writtenIn } from "./size.ts";
import { shell, theirs, theirStyle, together } from "./theirs.ts";

export interface Weight {
  script: Size;
  style: Size;
  html: Size;
  page: Size;
}

export interface Row {
  name: string;
  example: string;
  ours: Weight;
  theirs: Weight;
  merger: string[];
}

export interface Report {
  shape: 2;
  date: string;
  versions: Record<string, string>;
  shadcn: { cli: string; registry: string; commit: string };
  react: Size;
  base: { ours: Size; theirs: Size };
  rows: Row[];
  all: { ours: Omit<Weight, "page">; theirs: Omit<Weight, "page"> };
  everything: { ours: Size; theirs: Size };
  package: { dialog: Size; all: Size; full: Size };
  missing: string[];
  ownOnly: string[];
}

const holdsMerger = (text: string): boolean => text.includes("border-spacing-x");
const total = (texts: Iterable<string>): Size => [...texts].map(sizeOf).reduce(add, none);

export async function measure(): Promise<Report> {
  const list = ported().map(example);
  await buildSite(list);
  const base = { ours: sizeOf(await style([])), theirs: sizeOf(await theirStyle([])) };
  const chunks = new Map<string, string>();
  const used = { ours: new Set<string>(), theirs: new Set<string>() };
  const rows: Row[] = [];
  const inline = { ours: none, theirs: none };
  let react = none;

  for (const one of list) {
    const own = page(one.name);
    const built = await theirs(one);
    for (const [file, text] of own.chunks) chunks.set(file, text);
    for (const path of sources(one)) used.ours.add(path);
    for (const path of built.sources) used.theirs.add(path);
    const written = { ours: sizeOf(own.inline), theirs: sizeOf(writtenIn(built.html)) };
    inline.ours = add(inline.ours, written.ours);
    inline.theirs = add(inline.theirs, written.theirs);
    const sheet = { ours: sizeOf(await style(sources(one))), theirs: sizeOf(await theirStyle(built.sources)) };
    const script = { ours: add(total(own.chunks.values()), written.ours), theirs: add(total(built.script), written.theirs) };
    const shared = total(built.react);
    if (shared.gzip > react.gzip) react = shared;
    const document = shell(built, "", "/assets/styles-00000000.css");
    rows.push({
      name: one.name,
      example: one.file,
      ours: { script: script.ours, style: minus(sheet.ours, base.ours), html: sizeOf(own.html), page: [sizeOf(own.document), sheet.ours, total(own.chunks.values())].reduce(add, none) },
      theirs: { script: script.theirs, style: minus(sheet.theirs, base.theirs), html: sizeOf(withoutScripts(built.html)), page: [sizeOf(document), sheet.theirs, total(built.script), shared].reduce(add, none) },
      merger: [...own.chunks].filter(([, text]) => holdsMerger(text)).map(([file]) => file),
    });
  }

  const html = (side: "ours" | "theirs"): Size => rows.map((row) => row[side].html).reduce(add, none);
  return {
    shape: 2,
    date: today(),
    versions: versions(),
    shadcn: shadcn(),
    react,
    base,
    rows,
    all: {
      ours: { script: add(total(chunks.values()), inline.ours), style: minus(sizeOf(await style([...used.ours])), base.ours), html: html("ours") },
      theirs: { script: add(sizeOf(await together(list)), inline.theirs), style: minus(sizeOf(await theirStyle([...used.theirs])), base.theirs), html: html("theirs") },
    },
    everything: { ours: sizeOf(siteStyle()), theirs: sizeOf(await theirStyle("all")) },
    package: { dialog: sizeOf(packageStyle([example("dialog")])), all: sizeOf(packageStyle(list)), full: sizeOf(await fullPackageStyle()) },
    missing: ported().filter((name) => !rows.some((row) => row.name === name)),
    ownOnly,
  };
}
