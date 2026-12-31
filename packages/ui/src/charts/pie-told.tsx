import type { Children } from "statosphere";
import type { Row } from "../lib/chart/layout";
import { ChartData, ChartParts } from "./parts";
import { PieOf } from "./pie-of";

export function PieTold({ data, at, nameKey, before, children }: { data?: readonly Row[]; at: number; nameKey: string; before?: readonly (readonly Row[] | null)[]; children: Children }) {
  const chart = $use(ChartData);
  const parts = $use(ChartParts);
  return (
    <ChartData.Provider value={{ data: data ?? chart.data }}>
      <ChartParts.Provider value={{ ...parts, series: [{ ...parts.series[at]!, name: nameKey }], labelKey: undefined }}>{before ? (
            <PieOf before={before} rest={chart.data}>
              {children}
            </PieOf>
          ) : (
            children
          )}</ChartParts.Provider>
    </ChartData.Provider>
  );
}
