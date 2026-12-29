export type Side = "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
export type Align = "start" | "center" | "end";

export type OffsetFunction = (data: { side: Side; align: Align; anchor: { width: number; height: number }; positioner: { width: number; height: number } }) => number;

export interface Placement {
  side?: Side;
  align?: Align;
  sideOffset?: number | OffsetFunction;
  alignOffset?: number | OffsetFunction;
}

export type FixedPlacement = Omit<Placement, "sideOffset" | "alignOffset"> & { sideOffset?: number; alignOffset?: number };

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

export const offsets = (anchor: string, sideOffset: number | OffsetFunction, alignOffset: number | OffsetFunction): Record<string, string> => ({
  "position-anchor": anchor,
  ...(sideOffset && typeof sideOffset === "number" ? { "--side-offset": `${sideOffset}px` } : {}),
  ...(alignOffset && typeof alignOffset === "number" ? { "--align-offset": `${alignOffset}px` } : {}),
});
