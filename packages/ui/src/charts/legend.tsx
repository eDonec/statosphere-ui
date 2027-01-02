import type { Children } from "statosphere";
import { ChartPass } from "./parts";

export const LegendPlace = $context<{ verticalAlign: "top" | "bottom"; look?: string }>();

export interface ChartLegendProps {
  content?: Children;
  verticalAlign?: "top" | "bottom";
  class?: string;
}

export function Legend({ content, verticalAlign = "bottom", class: look }: ChartLegendProps) {
  const { draws } = $use(ChartPass);
  if (!draws) return <></>;
  return (
    <LegendPlace.Provider value={{ verticalAlign, look }}>
      <div class={`recharts-legend-wrapper chart-legend ${verticalAlign === "top" ? "row-start-1" : "-row-start-2"}`}>{content}</div>
    </LegendPlace.Provider>
  );
}
