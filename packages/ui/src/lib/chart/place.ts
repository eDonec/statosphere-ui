import type { Row } from "./layout";

export const amount = (row: Row | undefined, key: string): number | null => {
  const value = row?.[key];
  return value === null || value === undefined || value === "" || !Number.isFinite(+value) ? null : +value;
};

export const placeOn = ([low, high]: readonly [number, number], value: number): number => (high === low ? 0.5 : (high - value) / (high - low));

export const percent = (share: number): string => `${Math.round(share * 1e5) / 1e3}%`;

export function along(at: number, count: number, half: number, back = false): number {
  const gaps = count - 1 + 2 * half;
  const share = gaps > 0 ? (at + half) / gaps : 0.5;
  return back ? 1 - share : share;
}
