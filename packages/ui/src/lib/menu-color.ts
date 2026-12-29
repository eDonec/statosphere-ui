import { type ClassValue, cn } from "./cn";

type Color = "default" | "inverted" | "default-translucent" | "inverted-translucent";

export const MenuColor = $context<Color>("default");

export const colored = (color: Color, ...looks: ClassValue[]): string =>
  cn(...looks)
    .replace("cn-menu-target", color.startsWith("inverted") ? "$& dark" : "$&")
    .replace(/ ?cn-menu-translucent/, color.endsWith("translucent") ? "$&" : "");
