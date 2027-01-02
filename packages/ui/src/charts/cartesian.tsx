import type { Children } from "statosphere";
import { cn } from "../lib/cn";
import type { Row } from "../lib/chart/layout";
import type { Props } from "../lib/props";
import { styleText } from "../lib/style";
import { ChartData, ChartNames, ChartParts, ChartPass, type Kind, type Margin, type Parts, nameOf } from "./parts";

export type CartesianChartProps = Omit<Props<"div">, "data" | "aria-label"> & {
  "aria-label"?: string;
  data?: readonly Row[];
  margin?: Margin;
  layout?: "horizontal" | "vertical";
  stackOffset?: "none" | "expand";
  barSize?: number;
  accessibilityLayer?: boolean;
  children?: Children;
};

function Cartesian({ kind, data = [], margin, layout = "horizontal", stackOffset = "none", barSize, "aria-label": label, children, ...props }: CartesianChartProps & { kind: Kind }) {
  const parts: Parts = {
    kind,
    upright: layout === "vertical",
    margin: margin ? { top: 0, right: 0, bottom: 0, left: 0, ...margin } : { top: 5, right: 5, bottom: 5, left: 5 },
    left: 0,
    right: 0,
    above: 0,
    below: 0,
    label,
    told: false,
    mirrored: false,
    scale: stackOffset === "expand" ? { expand: true } : {},
    barSize,
    series: [],
    drawn: 0,
  };
  return (
    <ChartData.Provider value={{ data }}>
      <ChartParts.Provider value={parts}>
        <ChartPass.Provider value={{ draws: false }}>{children}</ChartPass.Provider>
        <Frame {...props}>{children}</Frame>
      </ChartParts.Provider>
    </ChartData.Provider>
  );
}

function Frame({ accessibilityLayer: _, class: look, style, children, ...props }: Omit<CartesianChartProps, "data" | "margin" | "layout" | "stackOffset" | "barSize">) {
  const parts = $use(ChartParts);
  const { names } = $use(ChartNames);
  const { margin, left, right, above, below, told } = parts;
  const [from, till] = [margin.left + left, margin.right + right];
  return (
    <div
      class={cn("recharts-wrapper chart-frame isolate grid size-full", look)}
      style={`padding:${margin.top}px 0 ${margin.bottom}px;grid-template:auto ${above}px minmax(0,1fr) ${below}px auto/${from}px minmax(0,1fr) ${till}px;--from:${from}px;--till:${till}px;--over:${margin.top + above}px;--under:${margin.bottom + below}px;--margin:0 ${margin.right}px 0 ${margin.left}px;${styleText(style as JSX.Style)}`}
      {...(told ? {} : { role: "img", "aria-label": nameOf(parts, names) })}
      {...props}
    >
      <ChartPass.Provider value={{ draws: true }}>{children}</ChartPass.Provider>
    </div>
  );
}


export const AreaChart = (props: CartesianChartProps) => <Cartesian kind="area" {...props} />;
export const BarChart = (props: CartesianChartProps) => <Cartesian kind="bar" {...props} />;
export const LineChart = (props: CartesianChartProps) => <Cartesian kind="line" {...props} />;

export function Defs({ children }: { children: Children }) {
  const { draws } = $use(ChartPass);
  if (!draws) return <></>;
  return (
    <svg class="absolute" width="0" height="0" aria-hidden="true">
      <defs>{children}</defs>
    </svg>
  );
}
