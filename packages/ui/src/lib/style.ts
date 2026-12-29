export const styleText = (style: JSX.Style | null | undefined): string => {
  if (!style) return "";
  if (typeof style === "string") return style.trim().replace(/;?$/, ";");
  return Object.entries(style)
    .filter(([, value]) => value !== null && value !== undefined && value !== false)
    .map(([name, value]) => `${name}:${value};`)
    .join("");
};

export const styled = (own: JSX.Style, given: unknown): string => styleText(own) + styleText(given as JSX.Style | undefined);
