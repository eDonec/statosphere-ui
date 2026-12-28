export type Side = "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
export type Align = "start" | "center" | "end";

export interface Placement {
  side?: Side;
  align?: Align;
  sideOffset?: number;
  alignOffset?: number;
}

const sides: Record<Side, string> = {
  top: "side-top",
  bottom: "side-bottom",
  left: "side-left",
  right: "side-right",
  "inline-start": "side-inline-start",
  "inline-end": "side-inline-end",
};

const across = { start: "along-x-start", center: "along-x-center", end: "along-x-end" };
const down = { start: "along-y-start", center: "along-y-center", end: "along-y-end" };

export const placed = (side: Side, align: Align): string => `anchored ${sides[side]} ${(side === "top" || side === "bottom" ? across : down)[align]}`;

export const offsets = (anchor: string, sideOffset: number, alignOffset: number): Record<string, string> => ({
  "position-anchor": anchor,
  ...(sideOffset ? { "--side-offset": `${sideOffset}px` } : {}),
  ...(alignOffset ? { "--align-offset": `${alignOffset}px` } : {}),
});
