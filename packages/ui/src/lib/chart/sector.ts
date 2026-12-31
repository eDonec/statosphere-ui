import { RADIAN, type Wedge, spot } from "./polar";

const sweepOf = (start: number, end: number): number => Math.sign(end - start) * Math.min(Math.abs(end - start), 359.999);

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
