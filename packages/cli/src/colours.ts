import { styleText } from "node:util";

const paint = (style: Parameters<typeof styleText>[0]) => (text: unknown) => styleText(style, String(text));

export const bold = paint("bold");
export const cyan = paint("cyan");
export const dim = paint("dim");
export const gray = paint("gray");
export const green = paint("green");
export const red = paint("red");
export const yellow = paint("yellow");
