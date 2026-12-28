const parts = (text: string): string[] => text.toLowerCase().split(/(\d+)/).filter(Boolean);
const order = (left: string | number, right: string | number): number => (left === right ? 0 : left > right ? 1 : -1);

export function alphanumeric(left: string, right: string): number {
  const [one, two] = [parts(left), parts(right)];
  for (let index = 0; index < Math.min(one.length, two.length); index += 1) {
    const [first, second] = [one[index] as string, two[index] as string];
    const [a, b] = [Number(first), Number(second)];
    const found = Number.isNaN(a) || Number.isNaN(b) ? (Number.isNaN(a) && Number.isNaN(b) ? order(first, second) : Number.isNaN(a) ? -1 : 1) : order(a, b);
    if (found) return found;
  }
  return one.length - two.length;
}

export const compare = (left: string | number, right: string | number): number =>
  typeof left === "string" && typeof right === "string" ? alphanumeric(left, right) : order(left, right);

export const includes = (value: string | number, wanted: string): boolean => `${value}`.toLowerCase().includes(wanted.toLowerCase());
export const isOneOf = (value: string, wanted: readonly string[]): boolean => wanted.length === 0 || wanted.includes(value);
export const toggled = (values: readonly string[], value: string, on = !values.includes(value)): string[] =>
  on ? [...new Set([...values, value])] : values.filter((each) => each !== value);
export const allToggled = (values: readonly string[], some: readonly string[], on: boolean): string[] =>
  on ? [...new Set([...values, ...some])] : values.filter((each) => !some.includes(each));
export const pagesOf = (count: number, size: number): number => Math.max(1, Math.ceil(count / size));

export function facetsOf(values: readonly string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const value of values) counts[value] = (counts[value] ?? 0) + 1;
  return counts;
}
