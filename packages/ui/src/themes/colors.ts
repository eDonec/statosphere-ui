import { type Shade, tailwindColors } from "./tailwind-colors.ts";

export const colorFormats = ["className", "hex", "rgb", "hsl", "oklch", "var"] as const;
export type ColorFormat = (typeof colorFormats)[number];

export interface Color extends Record<ColorFormat, string> {
  readonly name: string;
  readonly id: string;
  readonly scale: number;
  readonly foreground: "#000" | "#fff";
}

export interface ColorPalette {
  readonly name: string;
  readonly colors: readonly Color[];
}

const inside = (value: string) => value.slice(value.indexOf("(") + 1, -1).split(/\s*,\s*/).join(" ");

const linear = (channel: number) => {
  const part = channel / 255;
  return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
};

const foreground = (rgb: string) => {
  const [r = 0, g = 0, b = 0] = rgb.split(" ").map(Number);
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b) > 0.179 ? "#000" : "#fff";
};

const color = (name: string, shade: Shade): Color => {
  const id = `${name}-${shade.scale}`;
  const rgb = inside(shade.rgb);
  return { name, id, scale: shade.scale, className: id, hex: shade.hex, rgb, hsl: inside(shade.hsl), oklch: `oklch(${inside(shade.oklch)})`, var: `--color-${id}`, foreground: foreground(rgb) };
};

export const colorPalettes: readonly ColorPalette[] = Object.entries(tailwindColors).map(([name, shades]) => ({
  name,
  colors: shades.map((shade) => color(name, shade)),
}));
