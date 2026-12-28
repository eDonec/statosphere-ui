export interface Scale {
  min: number;
  max: number;
  step: number;
  gap: number;
}
export type NumberFormat = { readonly [option: string]: string | number | boolean };
export type Collision = "push" | "swap" | "none";

export const clamp = (value: number, low: number, high: number): number => Math.max(low, Math.min(value, high));

const decimals = (value: number): number => {
  const [digits = "", power = "0"] = value.toString().split("e");
  return Math.max(0, (digits.split(".")[1]?.length ?? 0) - Number(power));
};
const exact = (value: number): number => Number(value.toFixed(12));

export const toStep = (value: number, step: number, min: number): number =>
  Number((Math.round((value - min) / step) * step + min).toFixed(Math.max(decimals(step), decimals(min))));

export const stepBy = (value: number, by: number, { min, max }: Scale): number =>
  clamp(Number((value + by).toFixed(Math.max(decimals(value), decimals(by), decimals(min)))), min, max);

export const placeAt = (values: readonly number[], index: number, value: number, { min, max }: Pick<Scale, "min" | "max">): number[] =>
  values.with(index, clamp(clamp(value, min, max), values[index - 1] ?? -Infinity, values[index + 1] ?? Infinity)).sort((a, b) => a - b);

export const spaced = (values: readonly number[], gap: number): boolean => values.every((value, index) => index === 0 || Math.abs(value - values[index - 1]!) >= gap);

export const percent = (value: number, { min, max }: Pick<Scale, "min" | "max">): number => ((clamp(value, min, max) - min) * 100) / (max - min);

export const push = (values: readonly number[], index: number, value: number, { min, max, gap }: Scale, first: readonly number[] = values): number[] => {
  const next = [...values];
  const last = values.length - 1;
  next[index] = clamp(value, min + index * gap, max - (last - index) * gap);
  for (let at = index + 1; at <= last; at += 1) {
    const low = next[at - 1]! + gap;
    next[at] = clamp(Math.max(Math.min(next[at]!, first[at]!), low), low, max - (last - at) * gap);
  }
  for (let at = index - 1; at >= 0; at -= 1) {
    const high = next[at + 1]! - gap;
    next[at] = clamp(Math.min(Math.max(next[at]!, first[at]!), high), min + at * gap, high);
  }
  return next.map(exact);
};

export const move = (behaviour: Collision, values: readonly number[], first: readonly number[], index: number, value: number, scale: Scale): { values: number[]; index: number } => {
  if (behaviour === "push" || values.length === 1) return { values: push(values, index, value, scale), index };
  const { min, max, gap } = scale;
  const before = values[index - 1];
  const after = values[index + 1];
  const held = exact(clamp(value, before === undefined ? min : before + gap, after === undefined ? max : after - gap));
  const kept = values.with(index, held);
  const now = values[index]!;
  const swaps = behaviour === "swap" ? (after !== undefined && value > now && value >= after - 1e-7 ? 1 : before !== undefined && value < now && value <= before + 1e-7 ? -1 : 0) : 0;
  if (!swaps) return { values: kept, index };
  const target = index + swaps;
  const reached = swaps > 0 ? Math.max(value, kept[target]!) : Math.min(value, kept[target]!);
  const next = push(kept, target, reached, scale, kept.map((_, at) => (at === index ? held : (first[at] ?? values[at]!))));
  const low = next[index - 1];
  const high = next[index + 1];
  next[index] = exact(
    clamp(held, Math.max(low === undefined ? min : low + gap, min + index * gap), Math.min(high === undefined ? max : high - gap, max - (next.length - 1 - index) * gap)),
  );
  return { values: next, index: target };
};

export const spoken = (values: readonly number[], index: number, format?: NumberFormat | null, locale?: string | string[]): string | undefined => {
  const text = (): string => new Intl.NumberFormat(locale, (format ?? undefined) as Intl.NumberFormatOptions).format(values[index]!);
  if (values.length === 2) return `${text()} ${index === 0 ? "start" : "end"} range`;
  return format ? text() : undefined;
};
