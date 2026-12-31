import type { Radius } from "./parts";

export const cornersOf = (radius: Radius): string => {
  if (typeof radius === "number") return `rx:${radius}px`;
  const [a, b, c, d] = radius;
  return `clip-path:inset(${a || b ? 0 : "-1px"} ${b || c ? 0 : "-1px"} ${c || d ? 0 : "-1px"} ${d || a ? 0 : "-1px"} round ${a}px ${b}px ${c}px ${d}px)`;
};
