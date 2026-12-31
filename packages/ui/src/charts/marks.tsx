import type { Children } from "statosphere";
import type { Dotted, Radius } from "./parts";

export interface DotProps extends Dotted {
  cx?: number;
  cy?: number;
  class?: string;
}

export const Dot = ({ cx = 0, cy = 0, r = 3, fill, fillOpacity, opacity, stroke, strokeWidth, class: look }: DotProps) => (
  <circle class={`recharts-dot ${look ?? ""}`} cx={cx} cy={cy} r={r} fill={fill} fill-opacity={fillOpacity} opacity={opacity} stroke={stroke} stroke-width={strokeWidth} />
);

export interface RectangleProps {
  x?: string | number;
  y?: string | number;
  width?: string | number;
  height?: string | number;
  radius?: Radius;
  fill?: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  strokeDasharray?: string | number;
  strokeDashoffset?: string | number;
  class?: string;
}

const clip = ([a, b, c, d]: [number, number, number, number]): string => `clip-path:inset(${a || b ? 0 : "-1px"} ${b || c ? 0 : "-1px"} ${c || d ? 0 : "-1px"} ${d || a ? 0 : "-1px"} round ${a}px ${b}px ${c}px ${d}px)`;

export const Rectangle = ({ x, y, width, height, radius = 0, fill, fillOpacity, stroke, strokeWidth, strokeDasharray, strokeDashoffset, class: look }: RectangleProps) => (
  <rect
    class={`recharts-rectangle ${look ?? ""}`}
    x={x}
    y={y}
    width={width}
    height={height}
    rx={typeof radius === "number" ? radius : undefined}
    style={typeof radius === "number" ? undefined : clip(radius)}
    fill={fill}
    fill-opacity={fillOpacity}
    stroke={stroke}
    stroke-width={strokeWidth}
    stroke-dasharray={strokeDasharray}
    stroke-dashoffset={strokeDashoffset}
  />
);

export const Spot = ({ left, top, look, children }: { left: string; top: string; look?: string; children: Children }) => (
  <svg class={`absolute size-px overflow-visible ${look ?? ""}`} style={{ left, top }}>
    {children}
  </svg>
);
