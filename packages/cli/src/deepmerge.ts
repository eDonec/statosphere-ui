const isPlain = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const clone = <T>(value: T): T => (typeof value === "object" && value !== null ? structuredClone(value) : value);

export interface DeepmergeOptions {
  arrayMerge?: (base: any[], override: any[]) => any[];
}

export default function deepmerge<A, B>(base: A, override: B, options: DeepmergeOptions = {}): A & B {
  if (Array.isArray(base) && Array.isArray(override)) {
    return clone(options.arrayMerge?.(base, override) ?? [...base, ...override]) as A & B;
  }
  if (!isPlain(base) || !isPlain(override)) {
    return clone(override) as A & B;
  }
  const result: Record<string, unknown> = clone(base);
  for (const [key, value] of Object.entries(override)) {
    if (key !== "__proto__") {
      result[key] = Object.hasOwn(base, key) ? deepmerge(base[key], value, options) : clone(value);
    }
  }
  return result as A & B;
}

deepmerge.all = <T>(values: T[]): T => values.reduce((merged, value) => deepmerge(merged, value) as T, {} as T);
