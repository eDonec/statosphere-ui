import { between, reach, spokes } from "../lib/chart/polar";
import { marksOf, shareOn } from "../lib/chart/radar";
import { ChartData, ChartParts } from "./parts";
import { PolarChart, type PolarGridProps } from "./polar-parts";
import { Rings } from "./polar-rings";
import { Web } from "./polar-web";

export function WebNet({ gridType = "polygon", radialLines = true, polarRadius, polarAngles, ...look }: PolarGridProps) {
  const { data } = $use(ChartData);
  const { series } = $use(ChartParts);
  const { inner, outer, wedge } = $use(PolarChart);
  const keys = series.map(({ dataKey }) => dataKey);
  const own = { inner: { share: 0, px: 0 }, outer: polarRadius ? { share: 0, px: 0 } : outer };
  const given = polarRadius?.map((one) => reach(one, 0));
  const angles = $derived(polarAngles ?? spokes(data.length, wedge));
  const marks = $derived(given ? [] : marksOf(data, keys));
  const Net = gridType === "circle" ? Rings : Web;
  return <Net {...look} inner={inner} outer={outer} own={own} angles={angles} lines={radialLines ? angles : []} levels={given ?? marks.map((mark) => between(inner, outer, shareOn(marks, mark)))} />;
}
