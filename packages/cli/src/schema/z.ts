export type Path = PropertyKey[];

export interface Issue {
  code: "invalid_type" | "invalid_value" | "invalid_key" | "invalid_union" | "unrecognized_keys" | "custom";
  path: Path;
  message: string;
  discriminator?: string;
  soft?: boolean;
}

export class ZodError extends Error {
  readonly issues: Issue[];

  constructor(issues: Issue[]) {
    super(
      JSON.stringify(
        issues.map(({ soft, ...issue }) => issue),
        null,
        2,
      ),
    );
    this.name = "ZodError";
    this.issues = issues;
  }
}

export interface Refinement {
  message?: string;
  path?: Path;
}

export type Result<T> =
  { success: true; data: T; error?: undefined } | { success: false; data?: undefined; error: ZodError };
export type Run<T> = (value: unknown, path: Path, issues: Issue[]) => T;

export class ZodType<T> {
  declare readonly _output: T;
  readonly run: Run<T>;
  readonly fills: boolean;

  constructor(run: Run<T>, fills = false) {
    this.run = run;
    this.fills = fills;
  }

  safeParse(value: unknown): Result<T> {
    const issues: Issue[] = [];
    const data = this.run(value, [], issues);
    return issues.length ? { success: false, error: new ZodError(issues) } : { success: true, data };
  }

  parse(value: unknown): T {
    const result = this.safeParse(value);
    if (!result.success) {
      throw result.error;
    }
    return result.data;
  }

  optional(): ZodType<T | undefined> {
    return new ZodType(
      (value, path, issues) => (value === undefined && !this.fills ? undefined : this.run(value, path, issues)),
      this.fills,
    );
  }

  default(fallback: Exclude<T, undefined>): ZodType<Exclude<T, undefined>> {
    return new ZodType(
      (value, path, issues) =>
        (value === undefined ? fallback : this.run(value, path, issues)) as Exclude<T, undefined>,
      true,
    );
  }

  refine(check: (value: T) => unknown, options: Refinement | ((value: T) => Refinement) | string = {}): this {
    return this.with((value, path, issues) => {
      const before = issues.length;
      const data = this.run(value, path, issues);
      if (issues.length === before && !check(data)) {
        const found = typeof options === "function" ? options(data) : options;
        const { message = "Invalid input", path: at = [] } = typeof found === "string" ? { message: found } : found;
        issues.push({ code: "custom", path: [...path, ...at], message, soft: true });
      }
      return data;
    });
  }

  transform<U>(change: (value: T) => U): ZodType<U> {
    return new ZodType((value, path, issues) => {
      const before = issues.length;
      const data = this.run(value, path, issues);
      return issues.length === before ? change(data) : (data as unknown as U);
    });
  }

  pipe<U>(next: ZodType<U>): ZodType<U> {
    return new ZodType((value, path, issues) => {
      const before = issues.length;
      const data = this.run(value, path, issues);
      return issues.length === before ? next.run(data, path, issues) : (data as unknown as U);
    });
  }

  or<U>(other: ZodType<U>): ZodType<T | U> {
    return union([this, other]) as ZodType<T | U>;
  }

  with(run: Run<T>): this {
    return Object.assign(Object.create(Object.getPrototypeOf(this)), this, { run });
  }
}

export type infer<S extends ZodType<any>> = S["_output"];

const typeName = (value: unknown) =>
  value === null ? "null" : Array.isArray(value) ? "array" : Number.isNaN(value) ? "NaN" : typeof value;

function wrongType(expected: string, value: unknown, path: Path): Issue {
  return { code: "invalid_type", path, message: `Invalid input: expected ${expected}, received ${typeName(value)}` };
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function primitive<T>(expected: "string" | "number" | "boolean"): Run<T> {
  return (value, path, issues) => {
    if (typeof value !== expected || Number.isNaN(value)) {
      issues.push(wrongType(expected, value, path));
    }
    return value as T;
  };
}

type Message = string | { message: string };
const text = (message: Message | undefined, fallback: string) =>
  typeof message === "string" ? message : (message?.message ?? fallback);

class ZodString extends ZodType<string> {
  min(length: number, message?: Message) {
    return this.refine(
      (value) => value.length >= length,
      text(message, `Too small: expected string to have >=${length} characters`),
    );
  }

  max(length: number, message?: Message) {
    return this.refine(
      (value) => value.length <= length,
      text(message, `Too big: expected string to have <=${length} characters`),
    );
  }

  regex(pattern: RegExp, message?: Message) {
    return this.refine((value) => pattern.test(value), text(message, `Invalid string: must match pattern ${pattern}`));
  }

  startsWith(prefix: string, message?: Message) {
    return this.refine(
      (value) => value.startsWith(prefix),
      text(message, `Invalid string: must start with "${prefix}"`),
    );
  }
}

class ZodNumber extends ZodType<number> {
  min(least: number, message?: Message) {
    return this.refine((value) => value >= least, text(message, `Too small: expected number to be >=${least}`));
  }

  max(most: number, message?: Message) {
    return this.refine((value) => value <= most, text(message, `Too big: expected number to be <=${most}`));
  }
}

export const string = () => new ZodString(primitive("string"));
export const number = () => new ZodNumber(primitive("number"));
export const boolean = () => new ZodType<boolean>(primitive("boolean"));
export const coerce = {
  boolean: () => new ZodType<boolean>(Boolean),
  number: () => new ZodNumber((value, path, issues) => primitive<number>("number")(Number(value), path, issues)),
};
export const any = () => new ZodType<any>((value) => value);
export const unknown = () => new ZodType<unknown>((value) => value);
export const custom = <T>(check?: (value: unknown) => unknown) => {
  const type = new ZodType<T>((value) => value as T);
  return check ? type.refine(check) : type;
};
export const lazy = <T>(get: () => ZodType<T>) =>
  new ZodType<T>((value, path, issues) => get().run(value, path, issues));

export class ZodEnum<const V extends string | number | boolean> extends ZodType<V> {
  readonly options: readonly V[];

  constructor(options: readonly V[]) {
    super((value, path, issues) => {
      if (!options.includes(value as V)) {
        issues.push({
          code: "invalid_value",
          path,
          message:
            options.length === 1
              ? `Invalid input: expected ${JSON.stringify(options[0])}`
              : `Invalid option: expected one of ${options.map((option) => JSON.stringify(option)).join("|")}`,
        });
      }
      return value as V;
    });
    this.options = options;
  }

  exclude<const E extends V>(removed: readonly E[]) {
    return new ZodEnum(
      this.options.filter((option): option is Exclude<V, E> => !(removed as readonly unknown[]).includes(option)),
    );
  }
}

const enumeration = <const V extends string>(options: readonly V[]) => new ZodEnum(options);

export { enumeration as enum };
export const literal = <const V extends string | number | boolean>(value: V) => new ZodEnum([value]);

export const array = <T>(item: ZodType<T>) =>
  new ZodType<T[]>((value, path, issues) => {
    if (!Array.isArray(value)) {
      issues.push(wrongType("array", value, path));
      return value as T[];
    }
    return value.map((entry, index) => item.run(entry, [...path, index], issues));
  });

export const record = <T>(
  key: ZodType<string>,
  item: ZodType<T>,
  options: { error?: (issue: { code: string; issues?: Issue[] }) => string | undefined } = {},
) =>
  new ZodType<Record<string, T>>((value, path, issues) => {
    if (!isRecord(value)) {
      issues.push(wrongType("record", value, path));
      return value as Record<string, T>;
    }
    const result: Record<string, T> = {};
    for (const [name, entry] of Object.entries(value)) {
      if (name === "__proto__") {
        continue;
      }
      const found: Issue[] = [];
      key.run(name, [], found);
      if (found.length) {
        issues.push({
          code: "invalid_key",
          path: [...path, name],
          message: options.error?.({ code: "invalid_key", issues: found }) ?? "Invalid key in record",
        });
        continue;
      }
      result[name] = item.run(entry, [...path, name], issues);
    }
    return result;
  });

export const union = <const S extends readonly ZodType<any>[]>(options: S) =>
  new ZodType<S[number]["_output"]>((value, path, issues): S[number]["_output"] => {
    const failures: Issue[][] = [];
    for (const option of options) {
      const found: Issue[] = [];
      const data = option.run(value, path, found);
      if (!found.length) {
        return data;
      }
      failures.push(found);
    }
    const near = failures.filter((found) => found.every((issue) => issue.soft));
    issues.push(
      ...(near.length === 1 ? near[0] : [{ code: "invalid_union", path, message: "Invalid input" } as const]),
    );
    return value;
  });

export const intersection = <A, B>(left: ZodType<A>, right: ZodType<B>) =>
  new ZodType<A & B>((value, path, issues) => ({
    ...(left.run(value, path, issues) as A & object),
    ...(right.run(value, path, issues) as B & object),
  }));

type Shape = Record<string, ZodType<any>>;
type OptionalKeys<S extends Shape> = { [K in keyof S]: undefined extends S[K]["_output"] ? K : never }[keyof S];
type Flat<T> = { [K in keyof T]: T[K] } & {};
export type ObjectOutput<S extends Shape> = Flat<
  { [K in Exclude<keyof S, OptionalKeys<S>>]: S[K]["_output"] } & { [K in OptionalKeys<S>]?: S[K]["_output"] }
>;
export type Extra = "strip" | "strict" | "keep";

export class ZodObject<S extends Shape> extends ZodType<ObjectOutput<S>> {
  readonly shape: S;
  readonly extra: Extra;

  constructor(shape: S, extra: Extra = "strip") {
    super((value, path, issues) => {
      if (!isRecord(value)) {
        issues.push(wrongType("object", value, path));
        return value as ObjectOutput<S>;
      }
      const result: Record<string, unknown> = {};
      for (const key of Object.keys(shape)) {
        const data = shape[key].run(value[key], [...path, key], issues);
        if (data !== undefined || key in value) {
          result[key] = data;
        }
      }
      const others = Object.keys(value).filter((key) => !Object.hasOwn(shape, key) && key !== "__proto__");
      if (extra === "keep") {
        for (const key of others) {
          result[key] = value[key];
        }
      }
      if (extra === "strict" && others.length) {
        issues.push({
          code: "unrecognized_keys",
          path,
          message: `Unrecognized key${others.length > 1 ? "s" : ""}: ${others.map((key) => `"${key}"`).join(", ")}`,
        });
      }
      return result as ObjectOutput<S>;
    });
    this.shape = shape;
    this.extra = extra;
  }

  extend<E extends Shape>(more: E) {
    return new ZodObject({ ...this.shape, ...more } as unknown as Flat<Omit<S, keyof E> & E>, this.extra);
  }

  partial() {
    return new ZodObject(
      Object.fromEntries(Object.entries(this.shape).map(([key, schema]) => [key, schema.optional()])) as unknown as {
        [K in keyof S]: ZodType<S[K]["_output"] | undefined>;
      },
      this.extra,
    );
  }

  pick<K extends keyof S>(keys: { [P in K]: true }) {
    return new ZodObject(
      Object.fromEntries(Object.keys(keys).map((key) => [key, this.shape[key]])) as Pick<S, K>,
      this.extra,
    );
  }

  omit<K extends keyof S>(keys: { [P in K]: true }) {
    return new ZodObject(
      Object.fromEntries(Object.entries(this.shape).filter(([key]) => !(key in keys))) as unknown as Omit<S, K>,
      this.extra,
    );
  }

  strict() {
    return new ZodObject(this.shape, "strict");
  }

  passthrough() {
    return new ZodObject(this.shape, "keep");
  }
}

export const object = <S extends Shape>(shape: S) => new ZodObject(shape);

export const discriminatedUnion = <const S extends readonly ZodObject<any>[]>(key: string, options: S) =>
  new ZodType<S[number]["_output"]>((value, path, issues) => {
    if (!isRecord(value)) {
      issues.push(wrongType("object", value, path));
      return value as S[number]["_output"];
    }
    const option = options.find(({ shape }) => (shape[key] as ZodEnum<string>).options.includes(value[key] as string));
    if (!option) {
      issues.push({ code: "invalid_union", path: [...path, key], message: "Invalid input", discriminator: key });
      return value as S[number]["_output"];
    }
    return option.run(value, path, issues);
  });

export * as z from "./z.ts";
