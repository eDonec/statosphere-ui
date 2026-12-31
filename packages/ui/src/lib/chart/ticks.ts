const tidy = (value: number): number => +value.toPrecision(12);
const digits = (value: number): number => (value === 0 ? 1 : Math.floor(tidy(Math.log10(Math.abs(value)))) + 1);

function niceStep(rough: number, decimals: boolean, more: number): number {
  if (rough <= 0) return 0;
  const count = digits(rough);
  const size = 10 ** count;
  const share = count === 1 ? 0.1 : 0.05;
  const step = tidy((Math.ceil(tidy(rough / size / share)) + more) * share * size);
  return decimals ? step : Math.ceil(step);
}

function around(value: number, count: number, decimals: boolean): number[] {
  let step = 1;
  let middle = value;
  if (!Number.isInteger(value) && decimals) {
    if (Math.abs(value) < 1) {
      step = 10 ** (digits(value) - 1);
      middle = Math.floor(tidy(value / step)) * step;
    } else middle = Math.floor(value);
  } else if (value === 0) middle = Math.floor((count - 1) / 2);
  else if (!decimals) middle = Math.floor(value);
  return Array.from({ length: count }, (_, at) => tidy(middle + (at - Math.floor((count - 1) / 2)) * step));
}

export function niceTicks(min: number, max: number, tickCount = 5, decimals = true): number[] {
  const count = Math.max(tickCount, 2);
  if (min === max) return around(min, tickCount, decimals);
  for (let more = 0; ; more += 1) {
    const step = niceStep(tidy((max - min) / (count - 1)), decimals, more);
    const centre = (min + max) / 2;
    const middle = min <= 0 && max >= 0 ? 0 : tidy(centre - tidy(centre % step));
    let below = Math.ceil(tidy((middle - min) / step));
    let above = Math.ceil(tidy((max - middle) / step));
    const spare = count - (below + above + 1);
    if (spare < 0) continue;
    if (max > 0) above += spare;
    else below += spare;
    return Array.from({ length: below + above + 1 }, (_, at) => tidy(middle + (at - below) * step));
  }
}

export function fixedTicks(min: number, max: number, tickCount = 5, decimals = true): number[] {
  if (min === max) return [min];
  const step = niceStep(tidy((max - min) / (Math.max(tickCount, 2) - 1)), decimals, 0);
  return [...Array.from({ length: Math.ceil(tidy((max - min) / step)) }, (_, at) => tidy(min + at * step)), max];
}
