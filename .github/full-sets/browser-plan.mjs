import { readFileSync } from "node:fs";

const { only } = JSON.parse(readFileSync(new URL("browser.json", import.meta.url), "utf8"));
const parts = { chromium: 2, firefox: 4, webkit: 5 };
const popups = "alert-dialog combobox context-menu dialog drawer dropdown-menu hover-card menubar navigation-menu popover select sheet tooltip";
export const jobs = [
  ...Object.entries(parts).flatMap(([engine, count]) => Array.from({ length: count }, (_, at) => ({ name: `${engine} ${at + 1}-${count}`, engine, motion: "reduced", options: `--shard=${at + 1}/${count}` }))),
  ...[1, 2].map((at) => ({ name: `webkit normal ${at}-2`, engine: "webkit", motion: "normal", options: `--workers=2 --shard=${at}/2 ${popups}` })),
].filter(({ name }) => only === undefined || only.some((one) => name.startsWith(one)));
if (process.argv[2] === "matrix") console.log(`matrix=${JSON.stringify({ include: jobs })}`);
