import type { Row } from "../lib/chart/layout";
import { type Reach, type Wedge, middleOf, spokes, zoneOf } from "../lib/chart/polar";
import { webOf } from "../lib/chart/radar";
import type { Spot } from "../lib/chart/zone";
import { ChartData, ChartNames, ChartParts, nameOf } from "./parts";
import { PolarPane } from "./polar-pane";
import { PolarChart, type TipProps } from "./polar-parts";

const websOf = (rows: readonly Row[], keys: readonly string[], lines: readonly number[], inner: Reach, outer: Reach, wedge: Wedge): Spot[] => {
  const whole = Math.abs(wedge.end - wedge.start) >= 360;
  const half = (wedge.end - wedge.start) / Math.max(1, whole ? rows.length : rows.length - 1) / 2;
  const webs = lines.map((line) => webOf(rows, keys[line]!, keys, { inner, outer, wedge }).points);
  return spokes(rows.length, wedge).map((turn, row) => ({
    pie: 0,
    row,
    turn,
    far: middleOf(inner, outer),
    zone: zoneOf(whole || row > 0 ? turn - half : turn, whole || row < rows.length - 1 ? turn + half : turn, inner, outer),
    dots: webs.map((points) => (points[row]!.empty ? null : points[row]!.far)),
  }));
};

export function WebTip({ cursor, defaultIndex, offset, children }: TipProps) {
  const parts = $use(ChartParts);
  const { names } = $use(ChartNames);
  const { inner, outer, wedge } = $use(PolarChart);
  const { data } = $use(ChartData);
  const keys = parts.series.map(({ dataKey }) => dataKey);
  const dots = parts.series.flatMap(({ dot, color }, line) => (dot ? { line, r: dot.r ?? 4, fill: dot.fill ?? color, opacity: dot.fillOpacity ?? dot.opacity } : []));
  const lines = dots.map(({ line }) => line);
  const spots = $derived(websOf(data, keys, lines, inner, outer, wedge));
  return (
    <PolarPane kind="radar" spots={spots} cursor={cursor} dots={dots} label={nameOf(parts, names)} defaultIndex={defaultIndex} offset={offset}>
      {children}
    </PolarPane>
  );
}
