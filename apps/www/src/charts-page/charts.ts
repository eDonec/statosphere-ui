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
import pieDonut from "../charts/chart-pie-donut";
import pieDonutActive from "../charts/chart-pie-donut-active";
import pieDonutText from "../charts/chart-pie-donut-text";
import pieInteractive from "../charts/chart-pie-interactive";
import pieLabel from "../charts/chart-pie-label";
import pieLabelCustom from "../charts/chart-pie-label-custom";
import pieLabelList from "../charts/chart-pie-label-list";
import pieLegend from "../charts/chart-pie-legend";
import pieSeparatorNone from "../charts/chart-pie-separator-none";
import pieSimple from "../charts/chart-pie-simple";
import pieStacked from "../charts/chart-pie-stacked";
import radarDefault from "../charts/chart-radar-default";
import radarDots from "../charts/chart-radar-dots";
import radarGridCircle from "../charts/chart-radar-grid-circle";
import radarGridCircleFill from "../charts/chart-radar-grid-circle-fill";
import radarGridCircleNoLines from "../charts/chart-radar-grid-circle-no-lines";
import radarGridCustom from "../charts/chart-radar-grid-custom";
import radarGridFill from "../charts/chart-radar-grid-fill";
import radarGridNone from "../charts/chart-radar-grid-none";
import radarIcons from "../charts/chart-radar-icons";
import radarLabelCustom from "../charts/chart-radar-label-custom";
import radarLegend from "../charts/chart-radar-legend";
import radarLinesOnly from "../charts/chart-radar-lines-only";
import radarMultiple from "../charts/chart-radar-multiple";
import radarRadius from "../charts/chart-radar-radius";
import radialGrid from "../charts/chart-radial-grid";
import radialLabel from "../charts/chart-radial-label";
import radialShape from "../charts/chart-radial-shape";
import radialSimple from "../charts/chart-radial-simple";
import radialStacked from "../charts/chart-radial-stacked";
import radialText from "../charts/chart-radial-text";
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
  pie: [
    { name: "chart-pie-simple", Shown: pieSimple },
    { name: "chart-pie-separator-none", Shown: pieSeparatorNone },
    { name: "chart-pie-label", Shown: pieLabel },
    { name: "chart-pie-label-custom", Shown: pieLabelCustom },
    { name: "chart-pie-label-list", Shown: pieLabelList },
    { name: "chart-pie-legend", Shown: pieLegend },
    { name: "chart-pie-donut", Shown: pieDonut },
    { name: "chart-pie-donut-active", Shown: pieDonutActive },
    { name: "chart-pie-donut-text", Shown: pieDonutText },
    { name: "chart-pie-stacked", Shown: pieStacked },
    { name: "chart-pie-interactive", Shown: pieInteractive },
  ],
  radar: [
    { name: "chart-radar-default", Shown: radarDefault },
    { name: "chart-radar-dots", Shown: radarDots },
    { name: "chart-radar-lines-only", Shown: radarLinesOnly },
    { name: "chart-radar-label-custom", Shown: radarLabelCustom },
    { name: "chart-radar-grid-custom", Shown: radarGridCustom },
    { name: "chart-radar-grid-none", Shown: radarGridNone },
    { name: "chart-radar-grid-circle", Shown: radarGridCircle },
    { name: "chart-radar-grid-circle-no-lines", Shown: radarGridCircleNoLines },
    { name: "chart-radar-grid-circle-fill", Shown: radarGridCircleFill },
    { name: "chart-radar-grid-fill", Shown: radarGridFill },
    { name: "chart-radar-multiple", Shown: radarMultiple },
    { name: "chart-radar-legend", Shown: radarLegend },
    { name: "chart-radar-icons", Shown: radarIcons },
    { name: "chart-radar-radius", Shown: radarRadius },
  ],
  radial: [
    { name: "chart-radial-simple", Shown: radialSimple },
    { name: "chart-radial-label", Shown: radialLabel },
    { name: "chart-radial-grid", Shown: radialGrid },
    { name: "chart-radial-text", Shown: radialText },
    { name: "chart-radial-shape", Shown: radialShape },
    { name: "chart-radial-stacked", Shown: radialStacked },
  ],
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
