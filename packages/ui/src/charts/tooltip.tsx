import type { Children } from "statosphere";
import { layout } from "../lib/chart/layout";
import { PolarTip } from "./polar-tip";
import { ChartPoint } from "./point";
import { ChartData, ChartParts, ChartPass, keysOf } from "./parts";
import { Tip, type TipProps } from "./tip";

export { ChartPoint };

export interface ChartTooltipProps {
  content?: Children;
  cursor?: boolean;
  defaultIndex?: number;
  offset?: number;
}

export function Tooltip({ content, cursor = true, defaultIndex, offset = 10 }: ChartTooltipProps) {
  const { draws } = $use(ChartPass);
  const parts = $use(ChartParts);
  if (!draws) {
    parts.told = true;
    return <></>;
  }
  if (parts.kind === "pie" || parts.kind === "radar" || parts.kind === "radial")
    return (
      <PolarTip cursor={cursor} defaultIndex={defaultIndex} offset={offset}>
        {content}
      </PolarTip>
    );
  const Placed = parts.series.some(({ dot }) => dot) ? Dotted : Tip;
  return (
    <Placed cursor={cursor} defaultIndex={defaultIndex} offset={offset}>
      {content}
    </Placed>
  );
}

function Dotted(props: TipProps) {
  const { series, scale } = $use(ChartParts);
  const { data } = $use(ChartData);
  const keys = keysOf(series);
  return <Tip {...props} ends={layout(data, keys, scale).spans.map((spans) => spans.map((span) => span && span[1]))} />;
}
