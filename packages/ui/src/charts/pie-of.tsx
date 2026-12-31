import type { Children } from "statosphere";
import type { Row } from "../lib/chart/layout";
import { ChartData } from "./parts";
import { ChartPoint } from "./point";

export function PieOf({ before, rest, children }: { before: readonly (readonly Row[] | null)[]; rest: readonly Row[]; children: Children }) {
  const { data } = $use(ChartData);
  const point = $use(ChartPoint);
  const row = $derived(point.index - before.reduce((sum, rows) => sum + (rows ?? rest).length, 0));
  return (
    <div hidden={row < 0 || row >= data.length}>
      <ChartPoint.Provider value={{ index: Math.max(0, Math.min(row, data.length - 1)) }}>{children}</ChartPoint.Provider>
    </div>
  );
}
