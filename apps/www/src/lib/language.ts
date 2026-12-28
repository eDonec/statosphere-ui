export type Language = "en" | "ar" | "he";
export type Direction = "ltr" | "rtl";

export const languages: readonly { value: Language; label: string; dir: Direction }[] = [
  { value: "en", label: "English", dir: "ltr" },
  { value: "ar", label: "Arabic (العربية)", dir: "rtl" },
  { value: "he", label: "Hebrew (עברית)", dir: "rtl" },
];

export const Translation = $context<{ language: Language; dir: Direction }>({ language: "ar", dir: "rtl" });
