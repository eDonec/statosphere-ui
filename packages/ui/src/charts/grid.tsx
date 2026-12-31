import { ChartData, ChartParts, ChartPass } from "./parts";

const LINE_HEIGHT = 24;
const TICK_GAP = 5;
const COUNT = 5;

export interface CartesianGridProps {
  horizontal?: boolean;
  vertical?: boolean;
  stroke?: string;
  strokeDasharray?: string;
}

export function CartesianGrid({ horizontal = true, vertical = true, stroke = "#ccc", strokeDasharray }: CartesianGridProps) {
  const { draws } = $use(ChartPass);
  const { margin } = $use(ChartParts);
  if (!draws) return <></>;
  return (
    <>
      {horizontal && (
        <div class="chart-layer recharts-cartesian-grid recharts-cartesian-grid-horizontal" aria-hidden="true" style={`--gaps:${COUNT - 1};--need:${LINE_HEIGHT + TICK_GAP}px;--push:${Math.max(0, LINE_HEIGHT / 2 - margin.top)}px`}>
          <svg class="size-full overflow-visible">
            {Array.from({ length: COUNT }, (_, at) => {
              const y = `${(at / (COUNT - 1)) * 100}%`;
              return <line class="recharts-cartesian-grid-line chart-spaced-y" stroke={stroke} stroke-dasharray={strokeDasharray} x1="0" x2="100%" y1={y} y2={y} style={`--rest:${at}`} />;
            })}
          </svg>
        </div>
      )}
      {vertical && <Uprights stroke={stroke} />}
    </>
  );
}

function Uprights({ stroke }: { stroke: string }) {
  const { kind } = $use(ChartParts);
  const { data } = $use(ChartData);
  const half = kind === "bar" ? 0.5 : 0;
  return (
    <div class="chart-layer recharts-cartesian-grid recharts-cartesian-grid-vertical" aria-hidden="true">
      {data.map((_, at) => (
        <svg key={at} class="absolute inset-y-0 h-full w-px overflow-visible" style={{ left: `${((at + half) / Math.max(1, data.length - 1 + 2 * half)) * 100}%` }}>
          <line class="recharts-cartesian-grid-line" stroke={stroke} y2="100%" />
        </svg>
      ))}
    </div>
  );
}
