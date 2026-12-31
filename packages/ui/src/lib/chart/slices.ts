import type { Wedge } from "./polar";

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
