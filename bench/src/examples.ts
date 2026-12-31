import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

export const bench = resolve(import.meta.dirname, "..");
export const root = resolve(bench, "..");
export const library = resolve(process.env.OURS ?? root);

export interface Example {
  name: string;
  file: string;
  ours: string;
  theirs: string;
  toasts: "sonner" | "toast" | undefined;
}

export function example(name: string): Example {
  const file = `${name}-demo`;
  const ours = [`${import.meta.dirname}/examples/${file}.tsx`, `${library}/apps/www/src/examples/${file}.tsx`].find(existsSync);
  const theirs = `${bench}/shadcn/src/examples/${file}.tsx`;
  if (!ours || !existsSync(theirs)) throw new Error(`${file} is missing on ${ours ? "shadcn's" : "our"} side`);
  const [, toasts] = /@statosphere\/ui\/lib\/(sonner|toast)"/.exec(readFileSync(ours, "utf8")) ?? [];
  return { name, file, ours, theirs, toasts: toasts as Example["toasts"] };
}

export const ownOnly = ["code-block"];
export const ported = (): string[] =>
  readdirSync(`${library}/packages/ui/src/ui`)
    .filter((file) => /^[a-z].*\.tsx$/.test(file))
    .map((file) => file.slice(0, -4))
    .filter((name) => !ownOnly.includes(name))
    .sort();

const wide = new Set(["chart"]);

export const rowOf = ({ name }: Example): string => (wide.has(name) ? "w-full" : "flex w-full justify-center");
