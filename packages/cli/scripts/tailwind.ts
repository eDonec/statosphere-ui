import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const STYLES = new URL("../../ui/src/styles/", import.meta.url);

const read = (file: string): string =>
  readFileSync(fileURLToPath(new URL(file, STYLES)), "utf8")
    .replaceAll("\r\n", "\n")
    .trim()
    .replaceAll(/^@import "\.\/([^"]+)";\n?/gm, (_, imported: string) => `${read(imported)}\n\n`)
    .trim();

export const readTailwindCss = () => `${read("components.css")}\n`;
