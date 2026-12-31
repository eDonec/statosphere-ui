import { between, reach, spokes } from "../lib/chart/polar";
import { marksOf, shareOn } from "../lib/chart/radar";
import { ChartData, ChartParts } from "./parts";
import { Net } from "./polar-net";
import { PolarChart, type PolarGridProps } from "./polar-parts";

export function WebNet({ radialLines = true, polarRadius, polarAngles, ...look }: PolarGridProps) {
  const { data } = $use(ChartData);
  const { series } = $use(ChartParts);
  const { inner, outer, wedge } = $use(PolarChart);
  const keys = series.map(({ dataKey }) => dataKey);
  const own = { inner: { share: 0, px: 0 }, outer: polarRadius ? { share: 0, px: 0 } : outer };
  const given = polarRadius?.map((one) => reach(one, 0));
  const angles = $derived(polarAngles ?? spokes(data.length, wedge));
  const marks = $derived(given ? [] : marksOf(data, keys));
  return <Net {...look} inner={inner} outer={outer} own={own} angles={angles} lines={radialLines ? angles : []} levels={given ?? marks.map((mark) => between(inner, outer, shareOn(marks, mark)))} />;
}
