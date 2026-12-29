import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

type Text = string | ((...values: unknown[]) => string);
const { resolve } = createRequire(new URL("../../../bench/package.json", import.meta.url));
const locales: Record<string, { code: string; labels: Record<string, Text> }> = await import(pathToFileURL(resolve("react-day-picker/locale")).href);

const names = ["labelNav", "labelPrevious", "labelNext", "labelMonthDropdown", "labelYearDropdown", "labelWeekNumber", "labelWeekNumberHeader"];
const lib = { format: () => "{}" };
const said = (text: Text | undefined, ...values: unknown[]): string => (typeof text === "function" ? text(...values) : (text ?? ""));

const table = Object.fromEntries(
  Object.values(locales)
    .filter((locale) => locale.code && locale.labels)
    .map(({ code, labels }) => [
      code,
      [...names.map((name) => said(labels[name], "{}")), ...[{ today: true }, { selected: true }].map((modifiers) => said(labels.labelDayButton, new Date(), modifiers, {}, lib))],
    ])
    .sort(([left], [right]) => (left! < right! ? -1 : 1)),
);

writeFileSync(
  new URL("../src/lib/calendar-labels.ts", import.meta.url),
  `import type { Labels } from "./calendar";

const names = ${JSON.stringify([...names, "labelToday", "labelSelected"])} as const;
const table: Record<string, string[]> = {
${Object.entries(table).map(([code, texts]) => `  ${JSON.stringify(code)}: ${JSON.stringify(texts)},`).join("\n")}
};

export function labelsOf(locale: string): Required<Labels> {
  const language = locale.split("-")[0]!;
  const texts = table[locale] ?? table[language] ?? Object.entries(table).find(([code]) => code.startsWith(\`\${language}-\`))?.[1] ?? table["en-US"]!;
  return Object.fromEntries(names.map((name, index) => [name, texts[index]])) as unknown as Required<Labels>;
}
`,
);
