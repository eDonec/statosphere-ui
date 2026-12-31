import { lengthOf, reach, resolve } from "../lib/chart/polar";
import { sectorPath } from "../lib/chart/sector";
import type { Row } from "../lib/chart/layout";
import type { CellLook } from "./parts";

export interface SectorProps {
  innerRadius?: number | string;
  outerRadius?: number | string;
  startAngle?: number;
  endAngle?: number;
  cornerRadius?: number;
  fill?: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  class?: string;
  cx?: number;
  cy?: number;
  index?: number;
  isActive?: boolean;
  midAngle?: number;
  percent?: number;
  name?: string | number;
  value?: number;
  payload?: Row;
}

const NOMINAL = 120;

export const lined = (stroke: string | undefined): boolean => stroke !== undefined && stroke !== "none" && stroke !== "0" && stroke !== "#fff";

export const colorOf = (row: Row | undefined, cell: CellLook | undefined, fill: string): string => cell?.fill ?? (typeof row?.fill === "string" ? row.fill : fill);

const turnsOf = ({ startAngle = 0, endAngle = 0 }: SectorProps): string => `--a:${startAngle};--b:${endAngle}`;
const radiiOf = ({ innerRadius, outerRadius }: SectorProps): string => `--i:${lengthOf(reach(innerRadius, 0))};--o:${lengthOf(reach(outerRadius, 0))}`;

const sharesOf = (radius: number | string | undefined): boolean => reach(radius, 0).share > 0;

const roundOf = ({ innerRadius, outerRadius, startAngle = 0, endAngle = 0, cornerRadius = 0 }: SectorProps): string => {
  const size = sharesOf(innerRadius) || sharesOf(outerRadius) ? 1000 / NOMINAL : 1;
  return sectorPath(resolve(reach(innerRadius, 0), NOMINAL) * size, resolve(reach(outerRadius, 0), NOMINAL) * size, { start: startAngle, end: endAngle }, cornerRadius * size);
};

export const Sector = (props: SectorProps) => <Slab {...props} edged={lined(props.stroke)} />;

export const Slab = ({ innerRadius, outerRadius, startAngle, endAngle, cornerRadius = 0, fill = "#808080", fillOpacity, stroke, strokeWidth = 1, class: look = "", edged }: SectorProps & { edged: boolean }) =>
  cornerRadius > 0 ? (
    <path
      class={`recharts-sector ${sharesOf(innerRadius) || sharesOf(outerRadius) ? "polar-scaled" : ""} ${look}`}
      d={roundOf({ innerRadius, outerRadius, startAngle, endAngle, cornerRadius })}
      fill={fill}
      fill-opacity={fillOpacity}
      stroke={lined(stroke) ? stroke : undefined}
      stroke-width={lined(stroke) ? strokeWidth : undefined}
    />
  ) : edged ? (
    <g class={look}>
      <circle class="recharts-sector polar-slice" pathLength="360" stroke-opacity={fillOpacity} style={`${turnsOf({ startAngle, endAngle })};${radiiOf({ innerRadius, outerRadius })};--paint:${fill}`} />
      <circle class="polar-edge" pathLength="360" stroke={stroke} stroke-width={strokeWidth} style={`${turnsOf({ startAngle, endAngle })};--e:${lengthOf(reach(outerRadius, 0))}`} />
      <circle class="polar-edge" pathLength="360" stroke={stroke} stroke-width={strokeWidth} style={`${turnsOf({ startAngle, endAngle })};--e:${lengthOf(reach(innerRadius, 0))}`} />
      <line class="polar-spoke" x2="1" stroke={startAngle === endAngle ? "none" : stroke} stroke-width={strokeWidth} style={`--turn:${startAngle};${radiiOf({ innerRadius, outerRadius })}`} />
      <line class="polar-spoke" x2="1" stroke={startAngle === endAngle ? "none" : stroke} stroke-width={strokeWidth} style={`--turn:${endAngle};${radiiOf({ innerRadius, outerRadius })}`} />
    </g>
  ) : (
    <circle class={`recharts-sector polar-slice ${look}`} pathLength="360" stroke-opacity={fillOpacity} style={`${turnsOf({ startAngle, endAngle })};${radiiOf({ innerRadius, outerRadius })};--paint:${fill}`} />
  );
