import type { Row } from "../lib/chart/layout";
import { type Reach, type Wedge, middleOf, spokes, zoneOf } from "../lib/chart/polar";
import { webOf } from "../lib/chart/radar";
import { ChartData, ChartNames, ChartParts, nameOf } from "./parts";
import { PolarChart } from "./polar-parts";
import { WebMarks } from "./radar-marks";
import { Tip, type TipProps, type TipSpot } from "./tip";

const websOf = (rows: readonly Row[], keys: readonly string[], lines: readonly number[], inner: Reach, outer: Reach, wedge: Wedge): TipSpot[] => {
  const whole = Math.abs(wedge.end - wedge.start) >= 360;
  const half = (wedge.end - wedge.start) / Math.max(1, whole ? rows.length : rows.length - 1) / 2;
  const webs = lines.map((line) => webOf(rows, keys[line]!, keys, { inner, outer, wedge }).points);
  return spokes(rows.length, wedge).map((turn, row) => ({
    look: `--turn:${turn};--d:${middleOf(inner, outer)}${webs.map((points, i) => (points[row]!.empty ? `;--s${i}:hidden` : `;--p${i}:${points[row]!.far}`)).join("")}`,
    zone: zoneOf(whole || row > 0 ? turn - half : turn, whole || row < rows.length - 1 ? turn + half : turn, inner, outer),
  }));
};

export function WebTip({ cursor, defaultIndex, offset, children }: TipProps) {
  const parts = $use(ChartParts);
  const { names } = $use(ChartNames);
  const { inner, outer, wedge } = $use(PolarChart);
  const { data } = $use(ChartData);
  const keys = parts.series.map(({ dataKey }) => dataKey);
  const lines = parts.series.flatMap(({ dot }, line) => (dot ? line : []));
  const spots = $derived(websOf(data, keys, lines, inner, outer, wedge));
  return (
    <Tip spots={spots} way="radar" label={nameOf(parts, names)} defaultIndex={defaultIndex} offset={offset} marks={(cursor || lines.length > 0) && <WebMarks cursor={cursor} />}>
      {children}
    </Tip>
  );
}
