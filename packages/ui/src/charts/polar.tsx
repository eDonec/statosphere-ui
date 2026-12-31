import type { Children } from "statosphere";
import type { Row } from "../lib/chart/layout";
import { MARK, type Reach, type Wedge, pack, reach } from "../lib/chart/polar";
import { cn } from "../lib/cn";
import type { Props } from "../lib/props";
import { styleText } from "../lib/style";
import { ChartData, ChartNames, ChartParts, ChartPass, type Kind, type Margin, type Parts, nameOf } from "./parts";
import { type Polar, PolarChart } from "./polar-parts";

export type PolarChartProps = Omit<Props<"div">, "data" | "aria-label"> & {
  "aria-label"?: string;
  data?: readonly Row[];
  margin?: Margin;
  innerRadius?: number | string;
  outerRadius?: number | string;
  startAngle?: number;
  endAngle?: number;
  barGap?: number;
  barSize?: number;
  accessibilityLayer?: boolean;
  children?: Children;
};

function Round({ kind, turn, data = [], margin, innerRadius, outerRadius, startAngle, endAngle, barGap = 4, barSize, "aria-label": label, children, ...props }: PolarChartProps & { kind: Kind; turn: Wedge }) {
  const { top = 0, right = 0, bottom = 0, left = 0 } = margin ?? { top: 5, right: 5, bottom: 5, left: 5 };
  const parts: Parts = { kind, upright: false, margin: { top, right, bottom, left }, left: 0, right: 0, above: 0, below: 0, label, told: false, mirrored: false, scale: {}, series: [], drawn: 0 };
  const polar: Polar = { wedge: { start: startAngle ?? turn.start, end: endAngle ?? turn.end }, inner: reach(innerRadius, 0), outer: reach(outerRadius, "80%"), gap: barGap, size: barSize, pies: [], rings: [] };
  return (
    <ChartData.Provider value={{ data }}>
      <ChartParts.Provider value={parts}>
        <PolarChart.Provider value={polar}>
          <ChartPass.Provider value={{ draws: false }}>{children}</ChartPass.Provider>
          <Frame {...props}>{children}</Frame>
        </PolarChart.Provider>
      </ChartParts.Provider>
    </ChartData.Provider>
  );
}

function Frame({ accessibilityLayer: _, class: look, style, children, ...props }: Omit<PolarChartProps, "data" | "margin" | "innerRadius" | "outerRadius" | "startAngle" | "endAngle" | "barGap" | "barSize">) {
  const parts = $use(ChartParts);
  const { names } = $use(ChartNames);
  const { kind, margin, told } = parts;
  return (
    <div class={cn("recharts-wrapper polar-frame isolate size-full", look)} style={styleText(style as JSX.Style)} {...(told ? {} : { role: "img", "aria-label": nameOf(parts, names) })} {...props}>
      <div class={`polar-plot ${kind === "pie" ? "" : "polar-whole"}`} style={`--top:${margin.top}px;--right:${margin.right}px;--bottom:${margin.bottom}px;--left:${margin.left}px`}>
        <ChartPass.Provider value={{ draws: true }}>{children}</ChartPass.Provider>
      </div>
    </div>
  );
}

export const PieChart = (props: PolarChartProps) => <Round kind="pie" turn={{ start: 0, end: 360 }} {...props} />;
export const RadarChart = (props: PolarChartProps) => <Round kind="radar" turn={{ start: 90, end: -270 }} {...props} />;
export const RadialBarChart = (props: PolarChartProps) => <Round kind="radial" turn={{ start: 0, end: 360 }} {...props} />;

export const Layer = ({ class: look = "", style, children }: { class?: string; style?: string; children: Children }) => (
  <div class={`polar-layer ${look}`} style={style} aria-hidden="true">
    {children}
  </div>
);

export interface PolarViewBox {
  cx: number;
  cy: number;
  innerRadius: number;
  outerRadius: number;
  startAngle: number;
  endAngle: number;
  clockWise: boolean;
}

export const LabelBox = $context<{ inner: Reach; outer: Reach; wedge: Wedge }>();

export interface LabelProps {
  content?: (props: { viewBox: PolarViewBox }) => JSX.Element | null | undefined;
  children?: Children;
}

export function Label({ content, children }: LabelProps) {
  const { draws } = $use(ChartPass);
  if (!draws) return <></>;
  return <Centre content={content}>{children}</Centre>;
}

function Centre({ content, children }: LabelProps) {
  const { inner, outer, wedge } = $use(LabelBox);
  return (
    <div class="polar-layer recharts-label-layer z-20">
      <svg class={MARK}>{content ? content({ viewBox: { cx: 0, cy: 0, innerRadius: pack(inner), outerRadius: pack(outer), startAngle: wedge.start, endAngle: wedge.end, clockWise: wedge.start > wedge.end } }) : children}</svg>
    </div>
  );
}
