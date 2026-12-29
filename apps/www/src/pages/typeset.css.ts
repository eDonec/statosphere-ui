import { readFile } from "node:fs/promises";

export default () => readFile(new URL(import.meta.resolve("@statosphere/ui/styles/typeset.css")), "utf8");
