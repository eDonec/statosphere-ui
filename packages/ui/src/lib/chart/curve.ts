import type { Span } from "./layout";
import { along } from "./place";

export type CurveType = "linear" | "natural" | "monotone" | "step" | "stepBefore" | "stepAfter";

type Point = [x: number, y: number];

export const SIZE = 1000;

const at = (value: number): number => Math.round(value * 10) / 10;
const point = (x: number, y: number): string => `${at(x)},${at(y)}`;

function handles(values: readonly number[]): [number[], number[]] {
  const last = values.length - 1;
  const second = [2];
  const right = [values[0]! + 2 * values[1]!];
  for (let i = 1; i < last; i += 1) {
    const end = i === last - 1;
    const share = (end ? 2 : 1) / second[i - 1]!;
    second[i] = (end ? 7 : 4) - share;
    right[i] = (end ? 8 * values[i]! + values[last]! : 4 * values[i]! + 2 * values[i + 1]!) - share * right[i - 1]!;
  }
  const first: number[] = [];
  for (let i = last - 1; i >= 0; i -= 1) first[i] = (right[i]! - (i === last - 1 ? 0 : first[i + 1]!)) / second[i]!;
  return [first, first.map((_, i) => (i === last - 1 ? (values[last]! + first[i]!) / 2 : 2 * values[i + 1]! - first[i + 1]!))];
}

function slopes(points: readonly Point[]): number[] {
  const rise = points.slice(1).map(([x, y], i) => (y - points[i]![1]) / (x - points[i]![0]));
  const inner = points.map(([x], i) => {
    if (!i || i === points.length - 1) return 0;
    const [before, after] = [rise[i - 1]!, rise[i]!];
    const [left, right] = [x - points[i - 1]![0], points[i + 1]![0] - x];
    const middle = (before * right + after * left) / (left + right);
    return ((before < 0 ? -1 : 1) + (after < 0 ? -1 : 1)) * Math.min(Math.abs(before), Math.abs(after), 0.5 * Math.abs(middle)) || 0;
  });
  const last = points.length - 1;
  inner[0] = (3 * rise[0]! - inner[1]!) / 2;
  inner[last] = (3 * rise[last - 1]! - inner[last - 1]!) / 2;
  return inner;
}

function drawn(points: readonly Point[], type: CurveType): string {
  if (type.startsWith("step")) {
    const share = type === "step" ? 0.5 : type === "stepAfter" ? 1 : 0;
    const turns = points.slice(1).flatMap(([x, y], i) => {
      const [before, level] = points[i]!;
      const turn = before + (x - before) * share;
      return share ? [point(turn, level), point(turn, y)] : [point(turn, y), point(x, y)];
    });
    return [point(...points[0]!), ...turns, ...(share === 0.5 ? [point(...points.at(-1)!)] : [])].join("L");
  }
  if (type === "linear" || points.length < 3) return points.map(([x, y]) => point(x, y)).join("L");
  if (type === "natural") {
    const [ax, bx] = handles(points.map(([x]) => x));
    const [ay, by] = handles(points.map(([, y]) => y));
    return points.map(([x, y], i) => (i ? `C${point(ax[i - 1]!, ay[i - 1]!)},${point(bx[i - 1]!, by[i - 1]!)},${point(x, y)}` : point(x, y))).join("");
  }
  const slope = slopes(points);
  return points.map(([x, y], i) => {
    if (!i) return point(x, y);
    const [from, level] = points[i - 1]!;
    const third = (x - from) / 3;
    return `C${point(from + third, level + third * slope[i - 1]!)},${point(x - third, y - third * slope[i]!)},${point(x, y)}`;
  }).join("");
}

export function curve(spans: readonly Span[], type: CurveType, filled: boolean, back = false): string {
  const runs: [Point, Point][][] = [[]];
  spans.forEach((span, i) => {
    const x = along(i, spans.length, 0, back) * SIZE;
    if (span) runs.at(-1)!.push([[x, span[1] * SIZE], [x, span[0] * SIZE]]);
    else runs.push([]);
  });
  return runs
    .filter(({ length }) => length)
    .map((run) => {
      const line = `M${drawn(run.map(([end]) => end), type)}`;
      const home = type === "stepBefore" ? "stepAfter" : type === "stepAfter" ? "stepBefore" : type;
      return filled ? `${line}L${drawn(run.map(([, start]) => start).reverse(), home)}Z` : line;
    })
    .join("");
}
