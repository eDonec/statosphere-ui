import { ChartParts, ChartPass } from "./parts";
import type { PolarGridProps } from "./polar-parts";
import { WebNet } from "./radar-net";
import { RingNet } from "./radial-net";

export type { PolarGridProps };

export function PolarGrid(props: PolarGridProps) {
  const { draws } = $use(ChartPass);
  const { kind } = $use(ChartParts);
  if (!draws) return <></>;
  return kind === "radial" ? <RingNet {...props} /> : <WebNet {...props} />;
}
