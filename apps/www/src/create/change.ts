import type { Design } from "./design";

export function changeOf(field: string, value: string, design: Design, solidAccent: Design["menuAccent"]): Partial<Design> {
  if (field !== "color" && field !== "surface") return { [field]: value };
  const inverted = field === "color" ? value === "inverted" : design.menuColor.startsWith("inverted");
  const translucent = field === "surface" ? value === "translucent" : design.menuColor.endsWith("translucent");
  const menuColor = `${inverted ? "inverted" : "default"}${translucent ? "-translucent" : ""}` as Design["menuColor"];
  return { menuColor, menuAccent: translucent ? "subtle" : field === "surface" ? solidAccent : design.menuAccent };
}
