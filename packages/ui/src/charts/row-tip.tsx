import { AxisMarks } from "./axis-marks";
import { baseOf } from "./axis-spots";
import { ChartData, ChartNames, ChartParts, halfOf, nameOf } from "./parts";
import { Tip, TipPlaces, type TipProps } from "./tip";

export function RowTip({ cursor, defaultIndex, offset, children }: TipProps) {
  const parts = $use(ChartParts);
  const { names } = $use(ChartNames);
  const { data } = $use(ChartData);
  return (
    <TipPlaces.Provider value={{ count: data.length, places: [] }}>
      <Tip half={halfOf(parts.kind)} mirrored={parts.mirrored} base={baseOf(parts)} way={parts.upright ? "upright" : "across"} label={nameOf(parts, names)} defaultIndex={defaultIndex} offset={offset} marks={cursor && <AxisMarks cursor />}>
        {children}
      </Tip>
    </TipPlaces.Provider>
  );
}
