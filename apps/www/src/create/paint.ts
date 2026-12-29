import { type Design, isAvailable, isSquare, isTranslucent } from "./design";
import { mark } from "./mark";

export function paint(root: HTMLElement, design: Design, locks: readonly string[], dark: boolean): void {
  const { menuColor, style, baseColor } = design;
  const square = isSquare(style);
  const translucent = isTranslucent(menuColor);
  const values = {
    ...design,
    radius: square ? "none" : design.radius,
    color: menuColor.startsWith("inverted") ? "inverted" : "default",
    surface: translucent ? "translucent" : "solid",
  };
  mark(root, values, {
    body: "font",
    locks,
    isOff: (field, value) => (value === "inverted" && dark) || (value === "bold" && translucent) || (field === "radius" && value === "large" && style === "rhea"),
    isHidden: (field, value) => (field === "theme" || field === "chartColor") && !isAvailable(value, baseColor),
  });
  root.querySelector<HTMLButtonElement>("[data-picker]:has([data-field=radius]) > button")!.disabled = square;
}
