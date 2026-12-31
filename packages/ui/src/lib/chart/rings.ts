import { type Reach, between, beyond, resolve, tidy } from "./polar";

export interface Ring {
  inner: Reach;
  outer: Reach;
}

export function rings(count: number, columns: number, inner: Reach, outer: Reach, gap = 4, size?: number): Ring[][] {
  const whole = inner.share === 0 && outer.share === 0;
  const band = between({ share: 0, px: 0 }, beyond({ share: outer.share - inner.share, px: outer.px }, -inner.px), 1 / Math.max(1, count));
  const wide = resolve(band, whole ? 0 : 120);
  let space = gap;
  let first: Reach;
  let width: Reach;
  if (size === undefined) {
    if (wide * 0.8 - (columns - 1) * space <= 0) space = 0;
    first = { share: band.share * 0.1, px: band.px * 0.1 };
    width = { share: (band.share * 0.8) / columns, px: (band.px * 0.8 - (columns - 1) * space) / columns };
    if (whole && width.px > 1) width.px = Math.floor(width.px);
  } else {
    if (columns * size + (columns - 1) * space >= wide) space = 0;
    width = columns * size >= wide ? { share: (band.share / columns) * 0.9, px: (band.px / columns) * 0.9 } : { share: 0, px: size };
    first = { share: (band.share - columns * width.share) / 2, px: (band.px - columns * width.px - (columns - 1) * space) / 2 };
    if (whole) first.px = Math.trunc(first.px);
  }
  const sum = (of: (reach: Reach) => number): number => tidy(of(inner)) + of(first);
  return Array.from({ length: columns }, (_, column) =>
    Array.from({ length: count }, (_, i) => {
      const from = { share: sum((one) => one.share) + band.share * i + width.share * column, px: sum((one) => one.px) + band.px * i + (width.px + space) * column };
      return { inner: { share: tidy(from.share), px: tidy(from.px) }, outer: { share: tidy(from.share + width.share), px: tidy(from.px + width.px) } };
    }),
  );
}
