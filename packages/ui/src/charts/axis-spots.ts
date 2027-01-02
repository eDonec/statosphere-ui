import { type Parts, halfOf } from "./parts";

export const baseOf = ({ kind, upright, mirrored, margin, above, left }: Parts): string => {
  const half = halfOf(kind);
  const gaps = `(var(--of) - ${1 - 2 * half})`;
  const share = `(var(--at) + ${half} + max(0, 1 - ${gaps}) / 2) / max(1, ${gaps})`;
  return `--n:calc(${mirrored ? `1 - ${share}` : share});--w:calc(100% / max(1, ${gaps}));${
    upright ? `--x:calc((var(--chart-width) - ${margin.left + left}px) / 2);--y:calc(var(--n) * 100cqh);` : `--x:calc(var(--n) * 100cqw);--y:calc((var(--chart-height) + ${margin.bottom - above}px) / 2);`
  }`;
};
