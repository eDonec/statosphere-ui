import type { Result, Side, Verdict } from "./shape.ts";

export const confidence = 0.99;
export const smallest = 1;
const rounds = 10_000;

const round = (value: number): number => Math.round(value * 10) / 10;

export function quantile(sorted: ArrayLike<number>, at: number): number {
  const place = (sorted.length - 1) * at;
  const low = Math.floor(place);
  return sorted[low]! + (sorted[Math.ceil(place)]! - sorted[low]!) * (place - low);
}

const median = (values: readonly number[]): number => quantile(Float64Array.from(values).sort(), 0.5);

function random(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

export function interval(ours: readonly number[], theirs: readonly number[]): { low: number; high: number } {
  const next = random(20261231);
  const draw = (values: readonly number[]): number => {
    const picked = new Float64Array(values.length);
    for (let index = 0; index < values.length; index += 1) picked[index] = values[Math.floor(next() * values.length)]!;
    return quantile(picked.sort(), 0.5);
  };
  const differences = Float64Array.from({ length: rounds }, () => draw(ours) - draw(theirs)).sort();
  return { low: quantile(differences, (1 - confidence) / 2), high: quantile(differences, (1 + confidence) / 2) };
}

export const verdict = (difference: number, low: number, high: number): Verdict => (Math.abs(difference) < smallest || (low <= 0 && high >= 0) ? "tie" : difference < 0 ? "faster" : "slower");

const side = (values: readonly number[]): Side => ({ median: round(median(values)), p95: round(quantile(Float64Array.from(values).sort(), 0.95)), samples: values.length });

export function compare(ours: readonly number[], theirs: readonly number[]): Result {
  const { low, high } = interval(ours, theirs);
  const difference = median(ours) - median(theirs);
  return { ours: side(ours), theirs: side(theirs), difference: { median: round(difference), low: round(low), high: round(high) }, verdict: verdict(difference, low, high) };
}
