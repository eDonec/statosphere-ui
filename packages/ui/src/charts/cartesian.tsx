import type { Children } from "statosphere";
import { cn } from "../lib/cn";
import type { Row } from "../lib/chart/layout";
import type { Props } from "../lib/props";
import { styleText } from "../lib/style";
import { ChartData, ChartNames, ChartParts, ChartPass, type Kind, type Margin, type Parts, nameOf } from "./parts";

export type CartesianChartProps = Omit<Props<"div">, "data" | "aria-label"> & {
  "aria-label"?: string;
  data: readonly Row[];
  margin?: Margin;
  accessibilityLayer?: boolean;
  children?: Children;
};

function Cartesian({ kind, data, margin, "aria-label": label, children, ...props }: CartesianChartProps & { kind: Kind }) {
  const parts: Parts = { kind, label, told: false, margin: { top: 5, right: 5, bottom: 5, left: 5, ...margin }, below: 0, series: [], drawn: 0 };
  return (
    <ChartData.Provider value={{ data }}>
      <ChartParts.Provider value={parts}>
        <ChartPass.Provider value={{ draws: false }}>{children}</ChartPass.Provider>
        <Frame {...props}>{children}</Frame>
      </ChartParts.Provider>
    </ChartData.Provider>
  );
}

function Frame({ accessibilityLayer: _, class: look, style, children, ...props }: Omit<CartesianChartProps, "data" | "margin">) {
  const parts = $use(ChartParts);
  const { names } = $use(ChartNames);
  const { margin, below, told } = parts;
  return (
    <div
      class={cn("recharts-wrapper isolate grid size-full grid-cols-[minmax(0,1fr)]", look)}
      style={`padding:${margin.top}px ${margin.right}px ${margin.bottom}px ${margin.left}px;grid-template-rows:auto minmax(0,1fr) ${below}px auto;--from:${margin.left}px;--till:${margin.right}px;${styleText(style as JSX.Style)}`}
      {...(told ? {} : { role: "img", "aria-label": nameOf(parts, names) })}
      {...props}
    >
      <ChartPass.Provider value={{ draws: true }}>{children}</ChartPass.Provider>
    </div>
  );
}

export const AreaChart = (props: CartesianChartProps) => <Cartesian kind="area" {...props} />;
export const BarChart = (props: CartesianChartProps) => <Cartesian kind="bar" {...props} />;

export function Defs({ children }: { children: Children }) {
  const { draws } = $use(ChartPass);
  if (!draws) return <></>;
  return (
    <svg class="absolute" width="0" height="0" aria-hidden="true">
      <defs>{children}</defs>
    </svg>
  );
}
