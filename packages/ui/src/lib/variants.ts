import type { ClassValue } from "./cn";
import { cn } from "./cn";

type Groups = Record<string, Record<string, string>>;
type Choice<G extends Groups> = { [Name in keyof G]?: Extract<keyof G[Name], string> | null };

export interface Variants<G extends Groups> {
  (choice?: Choice<G> & { class?: ClassValue }): string;
  readonly groups: G;
}

export type VariantProps<V> = V extends Variants<infer G> ? { [Name in keyof G]?: Extract<keyof G[Name], string> } : never;

export function variants<const G extends Groups>(
  base: string,
  { variants: groups, defaults = {} }: { variants: G; defaults?: Choice<G> },
): Variants<G> {
  const pick = ({ class: look, ...choice }: Choice<G> & { class?: ClassValue } = {}): string => {
    const chosen = choice as unknown as Choice<G>;
    return cn(base, Object.keys(groups).map((name) => groups[name]?.[(chosen[name] ?? defaults[name]) as string]), look);
  };
  return Object.assign(pick, { groups });
}
