import { beyond, lengthOf, spokes } from "../lib/chart/polar";
import { ChartData } from "./parts";
import { Layer } from "./polar";
import { PolarChart } from "./polar-parts";
import { type AroundProps, Tick, textOf } from "./polar-tick";

export function WebAround({ dataKey, draw, format, counted, size, color }: AroundProps) {
  const { data } = $use(ChartData);
  const { outer, wedge } = $use(PolarChart);
  const place = `--d:${lengthOf(beyond(outer, size))}`;
  const ticks = $derived(
    spokes(data.length, wedge).map((angle, i) => {
      const value = dataKey === undefined ? i : ((data[i]![dataKey] as string | number | undefined) ?? "");
      return { angle, text: draw ? String(value) : textOf(format, counted, value, i) };
    }),
  );
  return (
    <Layer class="recharts-polar-angle-axis z-15">
      {ticks.map((tick, i) => (
        <Tick key={i} index={i} angle={tick.angle} text={tick.text} place={place} draw={draw} color={color} />
      ))}
    </Layer>
  );
}
