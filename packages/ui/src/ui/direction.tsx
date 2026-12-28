import type { Children } from "statosphere";

export type TextDirection = "ltr" | "rtl";

export const Direction = $context<TextDirection>("ltr");

export function DirectionProvider({ direction = "ltr", children }: { direction?: TextDirection; children?: Children }) {
  return <Direction.Provider value={direction}>{children}</Direction.Provider>;
}
