import { buildSite, measured, page, ported, style } from "./ours.ts";
import { react, reference, referenceStyle } from "./reference.ts";
import { add, minus, none, type Size, sizeOf } from "./size.ts";

export interface Row {
  name: string;
  ours: { script: Size; style: Size; html: Size };
  theirs: { script: Size; style: Size };
  merger: string[];
}

export interface Report {
  react: Size;
  base: { ours: Size; theirs: Size };
  rows: Row[];
  all: Omit<Row, "merger">;
  missing: string[];
  ownOnly: string[];
}

const holdsMerger = (text: string): boolean => text.includes("border-spacing-x");
const ownOnly = ["code-block"];

export async function measure(): Promise<Report> {
  buildSite();
  const list = measured();
  const base = { ours: sizeOf(await style([])), theirs: sizeOf(await referenceStyle([])) };
  const chunks = new Map<string, string>();
  const rows: Row[] = [];
  let html = none;

  for (const name of list) {
    const own = page(name);
    const theirs = await reference([name]);
    let script = none;
    for (const [file, text] of own.chunks) {
      chunks.set(file, text);
      script = add(script, sizeOf(text));
    }
    html = add(html, sizeOf(own.html));
    rows.push({
      name,
      ours: { script, style: minus(sizeOf(await style([name])), base.ours), html: sizeOf(own.html) },
      theirs: { script: sizeOf(theirs.script), style: minus(sizeOf(theirs.style), base.theirs) },
      merger: [...own.chunks].filter(([, text]) => holdsMerger(text)).map(([file]) => file),
    });
  }

  const theirs = await reference(list);
  return {
    react: sizeOf(await react()),
    base,
    rows,
    all: {
      name: "all",
      ours: { script: [...chunks.values()].map(sizeOf).reduce(add, none), style: sizeOf(await style(list)), html },
      theirs: { script: sizeOf(theirs.script), style: sizeOf(theirs.style) },
    },
    missing: ported().filter((name) => !list.includes(name) && !ownOnly.includes(name)),
    ownOnly,
  };
}
