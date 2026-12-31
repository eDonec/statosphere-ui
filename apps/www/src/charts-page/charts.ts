import areaAxes from "../charts/chart-area-axes";
import areaDefault from "../charts/chart-area-default";
import areaGradient from "../charts/chart-area-gradient";
import areaIcons from "../charts/chart-area-icons";
import areaInteractive from "../charts/chart-area-interactive";
import areaLegend from "../charts/chart-area-legend";
import areaLinear from "../charts/chart-area-linear";
import areaStacked from "../charts/chart-area-stacked";
import areaStackedExpand from "../charts/chart-area-stacked-expand";
import areaStep from "../charts/chart-area-step";
import barActive from "../charts/chart-bar-active";
import barDefault from "../charts/chart-bar-default";
import barHorizontal from "../charts/chart-bar-horizontal";
import barInteractive from "../charts/chart-bar-interactive";
import barLabel from "../charts/chart-bar-label";
import barLabelCustom from "../charts/chart-bar-label-custom";
import barMixed from "../charts/chart-bar-mixed";
import barMultiple from "../charts/chart-bar-multiple";
import barNegative from "../charts/chart-bar-negative";
import barStacked from "../charts/chart-bar-stacked";
import lineDefault from "../charts/chart-line-default";
import lineDots from "../charts/chart-line-dots";
import lineDotsColors from "../charts/chart-line-dots-colors";
import lineDotsCustom from "../charts/chart-line-dots-custom";
import lineInteractive from "../charts/chart-line-interactive";
import lineLabel from "../charts/chart-line-label";
import lineLabelCustom from "../charts/chart-line-label-custom";
import lineLinear from "../charts/chart-line-linear";
import lineMultiple from "../charts/chart-line-multiple";
import lineStep from "../charts/chart-line-step";
import tooltipAdvanced from "../charts/chart-tooltip-advanced";
import tooltipDefault from "../charts/chart-tooltip-default";
import tooltipFormatter from "../charts/chart-tooltip-formatter";
import tooltipIcons from "../charts/chart-tooltip-icons";
import tooltipIndicatorLine from "../charts/chart-tooltip-indicator-line";
import tooltipIndicatorNone from "../charts/chart-tooltip-indicator-none";
import tooltipLabelCustom from "../charts/chart-tooltip-label-custom";
import tooltipLabelFormatter from "../charts/chart-tooltip-label-formatter";
import tooltipLabelNone from "../charts/chart-tooltip-label-none";

export interface Chart {
  name: string;
  Shown: () => JSX.Element;
  wide?: boolean;
}

export const charts = {
  area: [
    { name: "chart-area-interactive", Shown: areaInteractive, wide: true },
    { name: "chart-area-default", Shown: areaDefault },
    { name: "chart-area-linear", Shown: areaLinear },
    { name: "chart-area-step", Shown: areaStep },
    { name: "chart-area-legend", Shown: areaLegend },
    { name: "chart-area-stacked", Shown: areaStacked },
    { name: "chart-area-stacked-expand", Shown: areaStackedExpand },
    { name: "chart-area-icons", Shown: areaIcons },
    { name: "chart-area-gradient", Shown: areaGradient },
    { name: "chart-area-axes", Shown: areaAxes },
  ],
  bar: [
    { name: "chart-bar-interactive", Shown: barInteractive, wide: true },
    { name: "chart-bar-default", Shown: barDefault },
    { name: "chart-bar-horizontal", Shown: barHorizontal },
    { name: "chart-bar-multiple", Shown: barMultiple },
    { name: "chart-bar-stacked", Shown: barStacked },
    { name: "chart-bar-label", Shown: barLabel },
    { name: "chart-bar-label-custom", Shown: barLabelCustom },
    { name: "chart-bar-mixed", Shown: barMixed },
    { name: "chart-bar-active", Shown: barActive },
    { name: "chart-bar-negative", Shown: barNegative },
  ],
  line: [
    { name: "chart-line-interactive", Shown: lineInteractive, wide: true },
    { name: "chart-line-default", Shown: lineDefault },
    { name: "chart-line-linear", Shown: lineLinear },
    { name: "chart-line-step", Shown: lineStep },
    { name: "chart-line-multiple", Shown: lineMultiple },
    { name: "chart-line-dots", Shown: lineDots },
    { name: "chart-line-dots-custom", Shown: lineDotsCustom },
    { name: "chart-line-dots-colors", Shown: lineDotsColors },
    { name: "chart-line-label", Shown: lineLabel },
    { name: "chart-line-label-custom", Shown: lineLabelCustom },
  ],
  pie: [],
  radar: [],
  radial: [],
  tooltip: [
    { name: "chart-tooltip-default", Shown: tooltipDefault },
    { name: "chart-tooltip-indicator-line", Shown: tooltipIndicatorLine },
    { name: "chart-tooltip-indicator-none", Shown: tooltipIndicatorNone },
    { name: "chart-tooltip-label-custom", Shown: tooltipLabelCustom },
    { name: "chart-tooltip-label-formatter", Shown: tooltipLabelFormatter },
    { name: "chart-tooltip-label-none", Shown: tooltipLabelNone },
    { name: "chart-tooltip-formatter", Shown: tooltipFormatter },
    { name: "chart-tooltip-icons", Shown: tooltipIcons },
    { name: "chart-tooltip-advanced", Shown: tooltipAdvanced },
  ],
} satisfies Record<string, readonly Chart[]>;

export type ChartType = keyof typeof charts;
