import areaInteractive from "../charts/chart-area-interactive";
import barMultiple from "../charts/chart-bar-multiple";
import barStacked from "../charts/chart-bar-stacked";

export interface Chart {
  name: string;
  Shown: () => JSX.Element;
  wide?: boolean;
}

export const charts = {
  area: [
    { name: "chart-area-interactive", Shown: areaInteractive, wide: true },
  ],
  bar: [
    { name: "chart-bar-multiple", Shown: barMultiple },
    { name: "chart-bar-stacked", Shown: barStacked },
  ],
  line: [],
  pie: [],
  radar: [],
  radial: [],
  tooltip: [],
} satisfies Record<string, readonly Chart[]>;

export type ChartType = keyof typeof charts;
