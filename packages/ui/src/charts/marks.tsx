import { cornersOf } from "./corners";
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

export const Rectangle = ({ x, y, width, height, radius = 0, fill, fillOpacity, stroke, strokeWidth, strokeDasharray, strokeDashoffset, class: look }: RectangleProps) => (
  <rect
    class={`recharts-rectangle ${look ?? ""}`}
    x={x}
    y={y}
    width={width}
    height={height}
    style={cornersOf(radius)}
    fill={fill}
    fill-opacity={fillOpacity}
    stroke={stroke}
    stroke-width={strokeWidth}
    stroke-dasharray={strokeDasharray}
    stroke-dashoffset={strokeDashoffset}
  />
);
