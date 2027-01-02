import { beyond, lengthOf } from "../lib/chart/polar";
import { linesOf } from "../lib/chart/radial";
import { ChartData, ChartParts, keysOf } from "./parts";
import { Layer } from "./polar";
import { PolarChart } from "./polar-parts";
import { type AroundProps, Tick, textOf } from "./polar-tick";

export function RingAround({ draw, format, counted, size, color }: AroundProps) {
  const { data } = $use(ChartData);
  const { series } = $use(ChartParts);
  const { outer, wedge, domain } = $use(PolarChart);
  const keys = keysOf(series);
  const place = `--d:${lengthOf(beyond(outer, size))}`;
  const ticks = $derived(
    linesOf(data, keys, wedge, domain)
      .filter(({ angle }, i) => i === 0 || Math.abs(angle - wedge.start) < 360)
      .map(({ value, angle }, i) => ({ angle, text: draw ? String(value) : textOf(format, counted, value, i) })),
  );
  return (
    <Layer class="recharts-polar-angle-axis z-15">
      {ticks.map((tick, i) => (
        <Tick key={i} index={i} angle={tick.angle} text={tick.text} place={place} draw={draw} color={color} />
      ))}
    </Layer>
  );
}
