import type { ChartType } from "./charts";

export const kinds: readonly { type: ChartType; name: string; title: string }[] = [
  { type: "area", name: "Area Charts", title: "Area Charts" },
  { type: "bar", name: "Bar Charts", title: "Bar Charts" },
  { type: "line", name: "Line Charts", title: "Line Charts" },
  { type: "pie", name: "Pie Charts", title: "Pie Charts" },
  { type: "radar", name: "Radar Charts", title: "Radar Charts" },
  { type: "radial", name: "Radial Charts", title: "Radial Charts" },
  { type: "tooltip", name: "Tooltips", title: "Tooltip Charts" },
];
