export interface Scale {
  min: number;
  max: number;
  step: number;
  gap: number;
}
export type NumberFormat = { readonly [option: string]: string | number | boolean };
export type Collision = "push" | "swap" | "none";

export const clamp = (value: number, low: number, high: number): number => Math.max(low, Math.min(value, high));

const tidy = (value: number, { min, max }: Pick<Scale, "min" | "max">): number => Number(value.toFixed(clamp(14 - Math.ceil(Math.log10(Math.max(-min, max))), 0, 100)));

export const toStep = (value: number, scale: Pick<Scale, "min" | "max" | "step">): number => tidy(Math.round((value - scale.min) / scale.step) * scale.step + scale.min, scale);

export const stepBy = (value: number, by: number, scale: Scale): number => clamp(tidy(value + by, scale), scale.min, scale.max);

export const placeAt = (values: readonly number[], index: number, value: number, { min, max }: Pick<Scale, "min" | "max">): number[] =>
  values.with(index, clamp(clamp(value, min, max), values[index - 1] ?? -Infinity, values[index + 1] ?? Infinity));

export const spaced = (values: readonly number[], gap: number): boolean => values.every((value, index) => index === 0 || Math.abs(value - values[index - 1]!) >= gap);

export const percent = (value: number, { min, max }: Pick<Scale, "min" | "max">): number => ((clamp(value, min, max) - min) * 100) / (max - min);

export const push = (values: readonly number[], index: number, value: number, scale: Scale, first: readonly number[] = values): number[] => {
  const { min, max, gap } = scale;
  const next = [...values];
  next[index] = clamp(value, min + index * gap, max - (values.length - 1 - index) * gap);
  for (const [way, limit] of [[1, max], [-1, min]] as const)
    for (let at = index + way; at in next; at += way) next[at] = way * Math.max(way * next[at - way]! + gap, Math.min(way * next[at]!, way * first[at]!, way * limit));
  return next.map((value) => tidy(value, scale));
};

export const move = (behaviour: Collision, values: readonly number[], first: readonly number[], index: number, value: number, scale: Scale): { values: number[]; index: number } => {
  if (behaviour === "push") return { values: push(values, index, value, scale), index };
  const now = values[index]!;
  const before = values[index - 1] ?? -Infinity;
  const after = values[index + 1] ?? Infinity;
  const held = tidy(clamp(value, before + scale.gap, after - scale.gap), scale);
  const kept = values.with(index, held);
  const target = index + (behaviour === "none" ? 0 : value > now && value >= after - 1e-7 ? 1 : value < now && value <= before + 1e-7 ? -1 : 0);
  return { values: target === index ? kept : push(kept, target, value, scale, first.with(index, held)), index: target };
};

export const spoken = (values: readonly number[], index: number, format?: NumberFormat | null, locale?: string | string[]): string | undefined => {
  const text = (): string => new Intl.NumberFormat(locale, (format ?? undefined) as Intl.NumberFormatOptions).format(values[index]!);
  if (values.length === 2) return `${text()} ${index === 0 ? "start" : "end"} range`;
  return format ? text() : undefined;
};
