import type { Children } from "statosphere";
import { ChartPass } from "./parts";

export const LegendPlace = $context<{ verticalAlign: "top" | "bottom" }>();

export interface ChartLegendProps {
  content?: Children;
  verticalAlign?: "top" | "bottom";
}

export function Legend({ content, verticalAlign = "bottom" }: ChartLegendProps) {
  const { draws } = $use(ChartPass);
  if (!draws) return <></>;
  return (
    <LegendPlace.Provider value={{ verticalAlign }}>
      <div class={`recharts-legend-wrapper ${verticalAlign === "top" ? "row-start-1" : "row-start-4"}`}>{content}</div>
    </LegendPlace.Provider>
  );
}
