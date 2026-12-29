import { DEFAULT_PRESETS } from "../../../../packages/cli/src/preset/defaults";
import { DEFAULT_CODE, DEFAULT_ITEM, readState, searchOf, type State } from "./address";
import { codeOf, DEFAULT_DESIGN, type Design, designOf, isTranslucent, normalise, type Part } from "./design";
import { SHUFFLE_PRESETS } from "./shuffle-presets";

export const create = $store({
  design: DEFAULT_DESIGN,
  trial: null as Design | null,
  solidAccent: DEFAULT_DESIGN.menuAccent,
  item: DEFAULT_ITEM,
  monorepo: false,
  rtl: false,
  pointer: false,
  locks: [] as readonly Part[],
  codes: [DEFAULT_CODE] as readonly string[],
  at: 0,
});

const state = (): State => ({ design: create.design, item: create.item, monorepo: create.monorepo, rtl: create.rtl, pointer: create.pointer });

function write(how: "pushState" | "replaceState"): void {
  const address = location.pathname + searchOf(state()) + location.hash;
  if (address !== location.pathname + location.search + location.hash) history[how](null, "", address);
}

function record(): void {
  if (!isTranslucent(create.design.menuColor)) create.solidAccent = create.design.menuAccent;
  const code = codeOf(create.design);
  if (code === create.codes[create.at]) return;
  create.codes = [...create.codes.slice(0, create.at + 1), code];
  create.at = create.codes.length - 1;
}

function read(): void {
  const next = readState(location.search);
  create.design = next.design;
  create.item = next.item;
  create.monorepo = next.monorepo;
  create.rtl = next.rtl;
  create.pointer = next.pointer;
}

export function start(): void {
  read();
  record();
  create.codes = [codeOf(create.design)];
  create.at = 0;
  write("replaceState");
}

export function follow(): void {
  read();
  record();
}

export function choose(part: Partial<Design>): void {
  create.trial = null;
  create.design = normalise({ ...create.design, ...part });
  record();
  write("pushState");
}

export function attempt(part: Partial<Design> | null): void {
  if (part || create.trial) create.trial = part && normalise({ ...create.design, ...part });
}

export function set(part: Partial<Omit<State, "design">>): void {
  create.item = part.item ?? create.item;
  create.monorepo = part.monorepo ?? create.monorepo;
  create.rtl = part.rtl ?? create.rtl;
  create.pointer = part.pointer ?? create.pointer;
  write("pushState");
}

export function open(code: string): void {
  const design = designOf(code);
  if (design) choose(design);
}

export function travel(by: 1 | -1): void {
  const code = create.codes[create.at + by];
  const design = code ? designOf(code) : null;
  if (!design) return;
  create.at += by;
  create.trial = null;
  create.design = design;
  write("replaceState");
}

export function toggleLock(part: Part): void {
  create.locks = create.locks.includes(part) ? create.locks.filter((other) => other !== part) : [...create.locks, part];
}

export function shuffle(): void {
  const others = SHUFFLE_PRESETS.filter((code) => code !== codeOf(create.design));
  const design = designOf(others[Math.floor(Math.random() * others.length)]!)!;
  choose({ ...design, ...Object.fromEntries(create.locks.map((part) => [part, create.design[part]])) });
}

export function reset(): void {
  const { title, description, rtl, ...preset } = DEFAULT_PRESETS[create.design.style];
  create.monorepo = false;
  choose(preset);
}
