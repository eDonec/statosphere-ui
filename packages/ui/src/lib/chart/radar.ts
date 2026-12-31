import type { Row } from "./layout";
import { amount } from "./place";
import { between, lengthOf, polygon, spokes } from "./polar";
import { type Room, sizeOf } from "./room";
import { niceTicks } from "./ticks";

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
