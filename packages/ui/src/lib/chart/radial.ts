import type { Key, Row } from "./layout";
import { amount } from "./place";
import type { Wedge } from "./polar";

export type Ends = readonly [number | "auto", number | "auto"];

const spansOf = (data: readonly Row[], keys: readonly Key[]) =>
  keys.map(({ dataKey, stackId }, at) =>
    data.map((row) => {
      const under = stackId === undefined ? 0 : keys.slice(0, at).reduce((sum, key) => sum + (key.stackId === stackId ? (amount(row, key.dataKey) ?? 0) : 0), 0);
      return [under, under + (amount(row, dataKey) ?? 0)] as const;
    }),
  );

const rangeOf = (values: readonly number[], [low, high]: Ends): [number, number] => [low === "auto" ? Math.min(0, ...values) : low, high === "auto" ? Math.max(0, ...values) : high];

const turnOn = ([from, till]: [number, number], { start, end }: Wedge, value: number): number => start + (till === from ? 0 : (Math.min(Math.max(value, from), till) - from) / (till - from)) * (end - start);

export function turnsOf(data: readonly Row[], keys: readonly Key[], wedge: Wedge, ends: Ends = ["auto", "auto"]): Wedge[][] {
  const spans = spansOf(data, keys);
  const range = rangeOf(spans.flat(2), ends);
  return spans.map((list) => list.map(([start, end]) => ({ start: turnOn(range, wedge, start), end: turnOn(range, wedge, end) })));
}

export function linesOf(data: readonly Row[], keys: readonly Key[], wedge: Wedge, ends: Ends = ["auto", "auto"]): { value: number; angle: number }[] {
  const range = rangeOf(spansOf(data, keys).flat(2), ends);
  const rough = (range[1] - range[0]) / 10;
  if (rough <= 0) return [];
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = power * (rough / power >= Math.sqrt(50) ? 10 : rough / power >= Math.sqrt(10) ? 5 : rough / power >= Math.SQRT2 ? 2 : 1);
  const first = Math.ceil(range[0] / step);
  return Array.from({ length: Math.floor(range[1] / step) - first + 1 }, (_, i) => (first + i) * step).map((value) => ({ value, angle: turnOn(range, wedge, value) }));
}

export const columnsOf = (keys: readonly Key[]): { columns: number; column: number[] } => {
  const names = keys.map(({ stackId }, at) => (stackId === undefined ? `own ${at}` : `stack ${stackId}`));
  const all = [...new Set(names)];
  return { columns: all.length, column: names.map((name) => all.indexOf(name)) };
};
