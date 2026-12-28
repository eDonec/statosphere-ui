import type { Children } from "statosphere";

export type Props<Tag extends keyof JSX.IntrinsicElements> = Omit<JSX.IntrinsicElements[Tag], "class" | "children"> & {
  class?: string;
  children?: Children;
};
