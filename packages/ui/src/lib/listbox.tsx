import type { Children } from "statosphere";
import type { Props } from "./props";

export type Items<Value> = Readonly<Record<string, Children>> | readonly { value: Value; label: Children }[];
export type Groups<Value> = readonly { [name: string]: unknown; items: readonly { value: Value; label: Children }[] }[];

export const flat = <Value,>(items: Items<Value> | Groups<Value> | undefined): Items<Value> | undefined =>
  Array.isArray(items) && items[0] && "items" in items[0] ? (items as Groups<Value>).flatMap((group) => group.items) : (items as Items<Value> | undefined);

const field = (value: unknown, name: "value" | "label"): unknown => (value && typeof value === "object" && name in value ? (value as Record<string, unknown>)[name] : undefined);

export function keyOf(value: unknown): string {
  const inner = field(value, "value");
  const own = inner === undefined ? value : inner;
  if (own === null || own === undefined) return "";
  return typeof own === "object" ? JSON.stringify(own) : String(own);
}

export function labelOf<Value>(value: Value, items: Items<Value> | undefined): Children | undefined {
  const own = field(value, "label");
  if (own !== undefined) return own as Children;
  if (Array.isArray(items)) return (items as readonly { value: Value; label: Children }[]).find((item) => keyOf(item.value) === keyOf(value))?.label;
  return (items as Readonly<Record<string, Children>> | undefined)?.[String(value)];
}

export const namesOf = (items: Items<unknown> | undefined): Readonly<Record<string, string>> =>
  Object.fromEntries((Array.isArray(items) ? items.map(({ value, label }) => [keyOf(value), label]) : Object.entries(items ?? {}).map(([key, label]) => [key === "null" ? "" : key, label])).map(([key, label]) => [key, isText(label) ? `${label}` : ""]));

export function nameIn(value: unknown, names: Readonly<Record<string, string>>): string | undefined {
  const own = field(value, "label");
  return own === undefined ? names[keyOf(value)] : isText(own) ? `${own}` : "";
}

export type Held = string | number | boolean | null;

export const listed = (value: unknown, multiple: boolean): readonly Held[] => (multiple ? ((value ?? []) as readonly Held[]) : value === null ? [] : [value as Held]);

export const isText = (label: unknown): label is string | number => typeof label === "string" || typeof label === "number";

export const jsonOf = (value: unknown): string | undefined =>
  typeof value === "string" ? undefined : JSON.stringify(value, (name, part: unknown) => (name === "label" && typeof part === "object" ? undefined : part));

export const textOf = (label: unknown, key: string): string => (isText(label) ? String(label) : key);

export type Change<Value> = (value: Value, event: Event) => void;

export type Stored = readonly { key: string; label: string; json?: string }[];

export interface StoreProps extends Pick<Props<"select">, "name" | "form" | "autocomplete" | "required" | "disabled" | "multiple"> {
  id: string;
  first: Stored;
  value?: string | null;
  open?: boolean | null;
  onValueChange?: Change<never>;
  onOpenChange?: Change<boolean>;
  onOpenChangeComplete?: (open: boolean) => void;
  input?: string | null;
  limit?: number;
  onInputValueChange?: Change<string>;
  onItemHighlighted?: Change<never>;
}

export function ChoiceStore({ first, value = null, open = null, onValueChange, onOpenChange, onOpenChangeComplete, input = null, limit, onInputValueChange, onItemHighlighted, ...props }: StoreProps) {
  let once = $state(first);
  return (
    <select
      {...props}
      tabindex={-1}
      aria-hidden="true"
      class="pointer-events-none sr-only"
      data-value={value ?? undefined}
      data-open={open === null ? undefined : `${open}`}
      data-input={input ?? undefined}
      data-limit={limit}
      onChange={(event) => onValueChange?.((event as unknown as CustomEvent<never>).detail, event)}
      onBeforeToggle={(event) => onOpenChange?.((event as unknown as CustomEvent<boolean>).detail, event)}
      onToggle={(event) => onOpenChangeComplete?.((event as unknown as CustomEvent<boolean>).detail)}
      onInput={(event) => onInputValueChange?.((event as unknown as CustomEvent<string>).detail, event)}
      onSelect={(event) => onItemHighlighted?.((event as unknown as CustomEvent<never>).detail, event)}
    >
      {once.map((one) => (
        <option key={one.key} value={one.key} label={one.label} data-json={one.json} selected />
      ))}
    </select>
  );
}
