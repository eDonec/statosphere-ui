export interface Reach {
  share: number;
  px: number;
}

export interface Wedge {
  start: number;
  end: number;
}

export const MARK = "recharts-surface polar-room polar-origin";

const RADIAN = Math.PI / 180;
const UNIT = 1e8;
const STEP = 1e4;

const tidy = (value: number): number => Math.round(value * 1e4) / 1e4 || 0;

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

const sweepOf = (start: number, end: number): number => Math.sign(end - start) * Math.min(Math.abs(end - start), 359.999);

const spot = (radius: number, angle: number): string => {
  const { x, y } = along(radius, angle);
  return `${x},${y}`;
};

function plain(inner: number, outer: number, { start, end }: Wedge): string {
  const angle = sweepOf(start, end);
  const till = start + angle;
  const long = Number(Math.abs(angle) > 180);
  const back = Number(start > till);
  const arc = `M${spot(outer, start)}A${outer},${outer},0,${long},${back},${spot(outer, till)}`;
  return inner > 0 ? `${arc}L${spot(inner, till)}A${inner},${inner},0,${long},${1 - back},${spot(inner, start)}Z` : `${arc}L0,0Z`;
}

function touch(radius: number, angle: number, sign: number, corner: number, outside: boolean) {
  const middle = radius + (outside ? corner : -corner);
  const theta = Math.asin(corner / middle) / RADIAN;
  return { theta, arc: spot(radius, angle + sign * theta), line: spot(middle * Math.cos(theta * RADIAN), angle) };
}

export function sectorPath(inner: number, outer: number, wedge: Wedge, corner = 0): string {
  const { start, end } = wedge;
  if (start === end || outer < inner) return "";
  const round = Math.min(corner, Math.abs(outer - inner) / 2);
  if (round <= 0 || Math.abs(start - end) >= 360) return plain(inner, outer, wedge);
  const sign = Math.sign(end - start);
  const back = Number(sign < 0);
  const angle = Math.abs(start - end);
  const from = touch(outer, start, sign, round, false);
  const till = touch(outer, end, -sign, round, false);
  const rest = angle - from.theta - till.theta;
  if (rest < 0) return plain(inner, outer, wedge);
  const bend = `A${round},${round},0,0,${back},`;
  const head = `M${from.line}${bend}${from.arc}A${outer},${outer},0,${Number(rest > 180)},${back},${till.arc}${bend}${till.line}`;
  if (inner <= 0) return `${head}L0,0Z`;
  const first = touch(inner, start, sign, round, true);
  const last = touch(inner, end, -sign, round, true);
  return `${head}L${last.line}${bend}${last.arc}A${inner},${inner},0,${Number(angle - first.theta - last.theta > 180)},${1 - back},${first.arc}${bend}${first.line}Z`;
}

export const arcPath = (radius: number, { start, end }: Wedge): string => {
  const angle = sweepOf(start, end);
  return `M${spot(radius, start)}A${radius},${radius},0,${Number(Math.abs(angle) > 180)},${Number(angle < 0)},${spot(radius, start + angle)}`;
};

export interface Slice extends Wedge {
  middle: number;
  percent: number;
}

export function slices(values: readonly number[], { start, end }: Wedge = { start: 0, end: 360 }, padding = 0, least = 0): Slice[] {
  const sum = values.reduce((total, value) => total + (value > 0 ? value : 0), 0);
  const sign = Math.sign(end - start);
  const whole = Math.min(Math.abs(end - start), 360);
  const filled = values.filter((value) => value !== 0).length;
  const gaps = (whole >= 360 ? filled : filled - 1) * padding;
  const room = whole - filled * least - gaps;
  let at = start;
  let first = true;
  return values.map((value) => {
    if (sum <= 0) return { start, end: start, middle: start, percent: 0 };
    const percent = value > 0 ? value / sum : 0;
    const from = first || value === 0 ? at : at + sign * padding;
    first = first && value === 0;
    at = from + sign * ((value === 0 ? 0 : least) + percent * room);
    return { start: from, end: at, middle: (from + at) / 2, percent };
  });
}

export const spokes = (count: number, { start, end }: Wedge = { start: 90, end: -270 }): number[] => {
  const whole = Math.abs(end - start) >= 360;
  const step = (end - start) / Math.max(1, whole ? count : count - 1);
  return Array.from({ length: count }, (_, i) => start + step * i);
};

export const polygon = (radii: readonly number[], angles: readonly number[]): string => (radii.length ? `M${radii.map((radius, i) => spot(radius, angles[i] ?? 0)).join("L")}Z` : "");

export interface Ring {
  inner: Reach;
  outer: Reach;
}

export function rings(count: number, columns: number, inner: Reach, outer: Reach, gap = 4, size?: number): Ring[][] {
  const whole = inner.share === 0 && outer.share === 0;
  const band = between({ share: 0, px: 0 }, beyond({ share: outer.share - inner.share, px: outer.px }, -inner.px), 1 / Math.max(1, count));
  const wide = resolve(band, whole ? 0 : 120);
  let space = gap;
  let first: Reach;
  let width: Reach;
  if (size === undefined) {
    if (wide * 0.8 - (columns - 1) * space <= 0) space = 0;
    first = { share: band.share * 0.1, px: band.px * 0.1 };
    width = { share: (band.share * 0.8) / columns, px: (band.px * 0.8 - (columns - 1) * space) / columns };
    if (whole && width.px > 1) width.px = Math.floor(width.px);
  } else {
    if (columns * size + (columns - 1) * space >= wide) space = 0;
    width = columns * size >= wide ? { share: (band.share / columns) * 0.9, px: (band.px / columns) * 0.9 } : { share: 0, px: size };
    first = { share: (band.share - columns * width.share) / 2, px: (band.px - columns * width.px - (columns - 1) * space) / 2 };
    if (whole) first.px = Math.trunc(first.px);
  }
  const sum = (of: (reach: Reach) => number): number => tidy(of(inner)) + of(first);
  return Array.from({ length: columns }, (_, column) =>
    Array.from({ length: count }, (_, i) => {
      const from = { share: sum((one) => one.share) + band.share * i + width.share * column, px: sum((one) => one.px) + band.px * i + (width.px + space) * column };
      return { inner: { share: tidy(from.share), px: tidy(from.px) }, outer: { share: tidy(from.share + width.share), px: tidy(from.px + width.px) } };
    }),
  );
}

const inTurn = (angle: number, { start, end }: Wedge): number | undefined => {
  const [low, high] = start < end ? [start, end] : [end, start];
  let at = angle;
  while (at > high) at -= 360;
  while (at < low) at += 360;
  return at <= high ? at : undefined;
};

export interface Pointed {
  radius: number;
  angle: number;
}

export function pointed(x: number, y: number, wedge: Wedge): Pointed | undefined {
  const angle = inTurn(Math.atan2(-y, x) / RADIAN, wedge);
  return angle === undefined ? undefined : { radius: Math.hypot(x, y), angle };
}

export const sliceAt = (list: readonly Slice[], x: number, y: number, inner: number, outer: number): number => {
  const radius = Math.hypot(x, y);
  return radius < inner || radius > outer ? -1 : list.findIndex((slice) => slice.start !== slice.end && pointed(x, y, slice) !== undefined);
};

export const nearest = (list: readonly number[], value: number, turn?: number): number => {
  const far = list.map((one) => {
    const way = Math.abs(one - value);
    return turn ? Math.min(way % turn, turn - (way % turn)) : way;
  });
  return far.indexOf(Math.min(...far));
};

export const sideOf = (angle: number): "start" | "middle" | "end" => {
  const across = Math.cos(angle * RADIAN);
  return across > 1e-5 ? "start" : across < -1e-5 ? "end" : "middle";
};

export const levelOf = (angle: number): "start" | "middle" | "end" => (Math.abs(Math.cos(angle * RADIAN)) > Math.SQRT1_2 + 1e-9 ? "middle" : Math.sin(angle * RADIAN) > 0 ? "end" : "start");
