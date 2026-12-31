import type { Children } from "statosphere";
import { DotTip } from "./dot-tip";
import { ChartParts, ChartPass } from "./parts";
import { ChartPoint } from "./point";
import { PolarTip } from "./polar-tip";
import { RowTip } from "./row-tip";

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
  const Placed = parts.series.some(({ dot }) => dot) ? DotTip : RowTip;
  return (
    <Placed cursor={cursor} defaultIndex={defaultIndex} offset={offset}>
      {content}
    </Placed>
  );
}
