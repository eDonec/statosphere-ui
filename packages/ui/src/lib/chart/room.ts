import { type Reach, type Wedge, resolve } from "./polar";

export interface Room {
  inner: Reach;
  outer: Reach;
  wedge: Wedge;
}

export const NOMINAL = 120;

export const scaled = ({ inner, outer }: Pick<Room, "inner" | "outer">): boolean => inner.share > 0 || outer.share > 0;

export const sizeOf = (one: Reach, room: Pick<Room, "inner" | "outer">): number => (scaled(room) ? (resolve(one, NOMINAL) * 1000) / NOMINAL : one.px);
