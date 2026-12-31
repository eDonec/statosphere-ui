import { type Row, amount } from "./layout";
import { type Reach, type Wedge, between, lengthOf, polygon, resolve, spokes } from "./polar";
import { niceTicks } from "./ticks";

export interface Room {
  inner: Reach;
  outer: Reach;
  wedge: Wedge;
}

export const NOMINAL = 120;

export const scaled = ({ inner, outer }: Pick<Room, "inner" | "outer">): boolean => inner.share > 0 || outer.share > 0;

export const sizeOf = (one: Reach, room: Pick<Room, "inner" | "outer">): number => (scaled(room) ? (resolve(one, NOMINAL) * 1000) / NOMINAL : one.px);

export const marksOf = (data: readonly Row[], keys: readonly string[], count = 5): number[] => {
  const values = data.flatMap((row) => keys.flatMap((key) => amount(row, key) ?? []));
  return niceTicks(Math.min(0, ...values), Math.max(0, ...values), count);
};

export const shareOn = (marks: readonly number[], value: number): number => {
  const low = marks[0] ?? 0;
  const high = marks.at(-1) ?? 1;
  return high === low ? 0 : (value - low) / (high - low);
};

export function webOf(data: readonly Row[], key: string, keys: readonly string[], room: Room): { path: string; points: { angle: number; far: string; empty: boolean }[] } {
  const marks = marksOf(data, keys);
  const angles = spokes(data.length, room.wedge);
  const reaches = data.map((row) => {
    const value = amount(row, key);
    return value === null ? null : between(room.inner, room.outer, shareOn(marks, value));
  });
  const full = reaches.flatMap((one, i) => (one ? [{ size: sizeOf(one, room), angle: angles[i]! }] : []));
  return {
    path: polygon(
      full.map(({ size }) => size),
      full.map(({ angle }) => angle),
    ),
    points: reaches.map((one, i) => ({ angle: angles[i]!, far: lengthOf(one ?? room.inner), empty: one === null })),
  };
}
