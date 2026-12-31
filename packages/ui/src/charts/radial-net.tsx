import { between, reach } from "../lib/chart/polar";
import { linesOf } from "../lib/chart/radial";
import { ChartData, ChartParts, keysOf } from "./parts";
import { PolarChart, type PolarGridProps } from "./polar-parts";
import { Rings } from "./polar-rings";
import { Web } from "./polar-web";

export function RingNet({ gridType = "polygon", radialLines = true, polarRadius, polarAngles, ...look }: PolarGridProps) {
  const { data } = $use(ChartData);
  const { series } = $use(ChartParts);
  const { inner, outer, wedge, domain } = $use(PolarChart);
  const keys = keysOf(series);
  const own = { inner: { share: 0, px: 0 }, outer: polarRadius ? { share: 0, px: 0 } : outer };
  const given = polarRadius?.map((one) => reach(one, 0));
  const angles = $derived(polarAngles ?? linesOf(data, keys, wedge, domain).map(({ angle }) => angle));
  const Net = gridType === "circle" ? Rings : Web;
  return <Net {...look} inner={inner} outer={outer} own={own} angles={angles} lines={radialLines ? angles : []} levels={given ?? data.map((_, i) => between(inner, outer, (i + 0.5) / data.length))} />;
}
