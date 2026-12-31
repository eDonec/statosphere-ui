import { niceTicks } from "./ticks";

export type Row = Record<string, string | number | boolean | null>;

export interface Key {
  dataKey: string;
  stackId?: string | number;
}

export type Span = [from: number, to: number] | null;

export interface Layout {
  ticks: number[];
  spans: Span[][];
}

export const amount = (row: Row | undefined, key: string): number | null => {
  const value = row?.[key];
  return value === null || value === undefined || value === "" || Number.isNaN(+value) ? null : +value;
};

export function layout(data: readonly Row[], keys: readonly Key[], tickCount?: number): Layout {
  const stacks: Record<string, number[]> = {};
  const values = keys.map(({ dataKey, stackId }) => {
    const reached = stackId === undefined ? undefined : (stacks[stackId] ??= data.map(() => 0));
    return data.map((row, at): Span => {
      const value = amount(row, dataKey);
      if (!reached) return value === null ? null : [0, value];
      const from = reached[at]!;
      return [from, (reached[at] = from + (value ?? 0))];
    });
  });
  const all = values.flat().flatMap((span) => span ?? []);
  const ticks = niceTicks(Math.min(0, ...all), Math.max(0, ...all), tickCount);
  const top = ticks.at(-1)!;
  const place = (value: number): number => (top - value) / (top - ticks[0]!);
  return { ticks, spans: values.map((list) => list.map((span) => span && [place(span[0]), place(span[1])])) };
}
