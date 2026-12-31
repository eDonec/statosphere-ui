import { fixedTicks, niceTicks } from "./ticks";

export type Row = Record<string, string | number | boolean | null>;

export interface Key {
  dataKey: string;
  stackId?: string | number;
}

export type Span = [from: number, to: number] | null;

export type Bound = number | "auto" | "dataMin" | "dataMax";

export interface Scale {
  count?: number;
  domain?: readonly [Bound, Bound];
  ticks?: readonly number[];
  expand?: boolean;
  flip?: boolean;
}

export interface Layout {
  ticks: number[];
  marks: number[];
  domain: [number, number];
  spans: Span[][];
  ends: (number | null)[][];
}

export const amount = (row: Row | undefined, key: string): number | null => {
  const value = row?.[key];
  return value === null || value === undefined || value === "" || !Number.isFinite(+value) ? null : +value;
};

export const placeOn = ([low, high]: readonly [number, number], value: number): number => (high === low ? 0.5 : (high - value) / (high - low));

export function layout(data: readonly Row[], keys: readonly Key[], { count = 5, ticks: given, domain: [least, most] = given ? [Math.min(...given), Math.max(...given)] : [0, "auto"], expand = false, flip = false }: Scale = {}): Layout {
  const stacks: Record<string, number[]> = {};
  const sums: Record<string, number[]> = {};
  if (expand)
    for (const { dataKey, stackId } of keys) {
      const sum = (sums[stackId ?? ""] ??= data.map(() => 0));
      data.forEach((row, at) => (sum[at]! += amount(row, dataKey) ?? 0));
    }
  const values = keys.map(({ dataKey, stackId }) => {
    const reached = stackId === undefined ? undefined : (stacks[stackId] ??= data.map(() => 0));
    return data.map((row, at): Span => {
      const value = amount(row, dataKey);
      if (!reached) return value === null ? null : [0, value];
      const from = reached[at]!;
      return [from, (reached[at] = from + (value ?? 0) / ((expand && sums[stackId!]![at]) || 1))];
    });
  });
  const all = values.flatMap((list, line) => list.flatMap((span) => (span ? (keys[line]!.stackId === undefined ? [span[1]] : span) : [])));
  const own: [number, number] = all.length ? [Math.min(...all), Math.max(...all)] : [0, 0];
  const low = Math.min(own[0], typeof least === "number" ? least : own[0]);
  const high = Math.max(own[1], typeof most === "number" ? most : own[1]);
  const nice = least === "auto" || most === "auto";
  const known = all.length > 0 || (typeof least === "number" && typeof most === "number");
  const steps = !known ? [] : nice ? niceTicks(low, high, count) : fixedTicks(low, high, count);
  const domain: [number, number] = nice && known ? [Math.min(low, steps[0]!), Math.max(high, steps.at(-1)!)] : [low, high];
  const base = Math.min(Math.max(0, domain[0]), domain[1]);
  const ticks = [...(given ?? steps)];
  const place = (value: number): number => placeOn(flip ? [domain[1], domain[0]] : domain, value);
  return {
    ticks,
    marks: ticks.map((tick) => place(tick)),
    domain,
    spans: values.map((list, line) => list.map((span) => span && [place(keys[line]!.stackId === undefined ? base : span[0]), place(span[1])])),
    ends: values.map((list) => list.map((span) => span && span[1])),
  };
}

export const percent = (share: number): string => `${Math.round(share * 1e5) / 1e3}%`;

export function along(at: number, count: number, half: number, back = false): number {
  const gaps = count - 1 + 2 * half;
  const share = gaps > 0 ? (at + half) / gaps : 0.5;
  return back ? 1 - share : share;
}
