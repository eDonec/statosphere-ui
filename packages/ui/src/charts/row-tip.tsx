import { AxisMarks } from "./axis-marks";
import { middleOf, spotsOf } from "./axis-spots";
import { ChartData, ChartNames, ChartParts, halfOf, nameOf } from "./parts";
import { Tip, type TipProps } from "./tip";

export function RowTip({ cursor, defaultIndex, offset, children }: TipProps) {
  const parts = $use(ChartParts);
  const { names } = $use(ChartNames);
  const { data } = $use(ChartData);
  const half = halfOf(parts.kind);
  const { mirrored } = parts;
  const rest = middleOf(parts);
  const spots = $derived(spotsOf(data, half, mirrored, rest));
  return (
    <Tip spots={spots} way={parts.upright ? "upright" : "across"} label={nameOf(parts, names)} defaultIndex={defaultIndex} offset={offset} marks={cursor && <AxisMarks cursor />}>
      {children}
    </Tip>
  );
}
