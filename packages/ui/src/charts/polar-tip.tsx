import { ChartParts } from "./parts";
import { PieTip } from "./pie-tip";
import { WebTip } from "./radar-tip";
import { RingTip } from "./radial-tip";
import type { TipProps } from "./tip";

export function PolarTip({ children, ...props }: TipProps) {
  const { kind } = $use(ChartParts);
  return kind === "pie" ? <PieTip {...props}>{children}</PieTip> : kind === "radar" ? <WebTip {...props}>{children}</WebTip> : <RingTip {...props}>{children}</RingTip>;
}
