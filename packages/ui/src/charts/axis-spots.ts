import type { Row } from "../lib/chart/layout";
import { along, percent } from "../lib/chart/place";
import { type Parts, halfOf } from "./parts";
import type { TipSpot } from "./tip";

export const middleOf = ({ upright, margin, above, left }: Parts): string =>
  upright ? `--x:calc((var(--chart-width) - ${margin.left + left}px) / 2);--y:calc(var(--n) * 100cqh)` : `--x:calc(var(--n) * 100cqw);--y:calc((var(--chart-height) + ${margin.bottom - above}px) / 2)`;

export const spotsOf = (data: readonly Row[], half: number, mirrored: boolean, rest: string, more?: (row: number) => string): TipSpot[] =>
  data.map((_, row) => {
    const at = along(row, data.length, half, mirrored);
    return { at, look: `--n:${at};--w:${percent(1 / Math.max(1, data.length - 1 + 2 * half))};${rest}${more?.(row) ?? ""}` };
  });
