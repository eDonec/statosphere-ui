import type { Zone } from "./zone";

export interface Reach {
  share: number;
  px: number;
}

export interface Wedge {
  start: number;
  end: number;
}

export const MARK = "recharts-surface polar-room polar-origin";

export const RADIAN = Math.PI / 180;
const UNIT = 1e8;
const STEP = 1e4;

export const tidy = (value: number): number => Math.round(value * 1e4) / 1e4 || 0;

export const pack = ({ share, px }: Reach): number => Math.round((share * UNIT) / STEP) * STEP + px;

export const unpack = (value: number): Reach => {
  const steps = Math.round(value / STEP);
  return { share: (steps * STEP) / UNIT || 0, px: tidy(value - steps * STEP) };
};

export function reach(value: number | string | undefined, usual: number | string): Reach {
  const given = value ?? usual;
  if (typeof given === "number") return unpack(given);
  const amount = Number.parseFloat(given);
  if (Number.isNaN(amount)) return reach(undefined, usual === given ? 0 : usual);
  return given.trim().endsWith("%") ? { share: amount / 100, px: 0 } : { share: 0, px: amount };
}

export const between = (from: Reach, till: Reach, share: number): Reach => ({ share: from.share + (till.share - from.share) * share, px: from.px + (till.px - from.px) * share });

export const beyond = ({ share, px }: Reach, more: number): Reach => ({ share, px: px + more });

export const resolve = ({ share, px }: Reach, half: number): number => Math.max(0, share * half + px);

export const lengthOf = ({ share, px }: Reach): string => (share === 0 ? `${tidy(px)}px` : px === 0 ? `calc(var(--r)*${tidy(share)})` : `calc(var(--r)*${tidy(share)} + ${tidy(px)}px)`);

export const direction = (angle: number): string => {
  const { x, y } = along(1, angle);
  return `--dx:${x};--dy:${y}`;
};

export const along = (radius: number, angle: number): { x: number; y: number } => ({ x: tidy(Math.cos(angle * RADIAN) * radius), y: tidy(-Math.sin(angle * RADIAN) * radius) });

export const turned = ({ start, end }: Wedge): Wedge => ({ start, end: start + Math.sign(end - start) * Math.min(Math.abs(end - start), 360) });

export const spot = (radius: number, angle: number): string => {
  const { x, y } = along(radius, angle);
  return `${x},${y}`;
};

export const spokes = (count: number, { start, end }: Wedge = { start: 90, end: -270 }): number[] => {
  const whole = Math.abs(end - start) >= 360;
  const step = (end - start) / Math.max(1, whole ? count : count - 1);
  return Array.from({ length: count }, (_, i) => start + step * i);
};

export const polygon = (radii: readonly number[], angles: readonly number[]): string => (radii.length ? `M${radii.map((radius, i) => spot(radius, angles[i] ?? 0)).join("L")}Z` : "");

export const sideOf = (angle: number): "start" | "middle" | "end" => {
  const across = Math.cos(angle * RADIAN);
  return across > 1e-5 ? "start" : across < -1e-5 ? "end" : "middle";
};

export const levelOf = (angle: number): "start" | "middle" | "end" => (Math.abs(Math.cos(angle * RADIAN)) > Math.SQRT1_2 + 1e-9 ? "middle" : Math.sin(angle * RADIAN) > 0 ? "end" : "start");

export const MIDDLE = "--turn:var(--v0);--d:calc(var(--r) * var(--v1) + var(--v2) * 1px)";

export const middleOf = (inner: Reach, outer: Reach): [share: number, px: number] => {
  const { share, px } = between(inner, outer, 0.5);
  return [tidy(share), tidy(px)];
};

export const zoneOf = (from: number, till: number, inner: Reach, outer: Reach): Zone => [Math.min(from, till), Math.abs(till - from), inner.share, inner.px, outer.share, outer.px];
