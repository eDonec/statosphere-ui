import { DEFAULTS, isKnown, type Param, type Params, readParams, searchOf, shuffled } from "./params";

export const typeset = $store({
  params: DEFAULTS,
  trial: null as Params | null,
  locks: [] as readonly Param[],
  entries: [""] as readonly string[],
  at: 0,
});

function show(params: Params): void {
  typeset.trial = null;
  typeset.params = params;
  history.replaceState(null, "", location.pathname + searchOf(params) + location.hash);
}

function commit(params: Params): void {
  show(params);
  const entry = searchOf(params);
  if (entry === typeset.entries[typeset.at]) return;
  typeset.entries = [...typeset.entries.slice(0, typeset.at + 1), entry];
  typeset.at = typeset.entries.length - 1;
}

export function start(): void {
  const params = readParams(location.search);
  typeset.entries = [searchOf(params)];
  typeset.at = 0;
  show(params);
}

export function choose(param: Param, value: string): void {
  if (isKnown(param, value)) commit({ ...typeset.params, [param]: value });
}

export function attempt(param: Param, value: string): void {
  if (isKnown(param, value)) typeset.trial = { ...typeset.params, [param]: value };
}

export function settle(): void {
  if (typeset.trial) typeset.trial = null;
}

export function travel(by: 1 | -1): void {
  const entry = typeset.entries[typeset.at + by];
  if (entry === undefined) return;
  typeset.at += by;
  show(readParams(entry));
}

export function toggleLock(param: Param): void {
  typeset.locks = typeset.locks.includes(param) ? typeset.locks.filter((other) => other !== param) : [...typeset.locks, param];
}

export const shuffle = (): void => commit(shuffled(typeset.params, typeset.locks));

export const reset = (): void => commit(DEFAULTS);
