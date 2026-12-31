import { readFileSync } from "node:fs";
import { library, root } from "./examples.ts";
import { version } from "./theirs.ts";

const read = <Shape>(path: string): Shape => JSON.parse(readFileSync(`${root}/${path}`, "utf8")) as Shape;
const listed = ["react", "react-dom", "@base-ui/react", "react-day-picker", "embla-carousel-react", "cmdk", "sonner", "input-otp", "react-resizable-panels", "cn", "tailwindcss", "vite"];

export const versions = (): Record<string, string> => ({
  statosphere: read<{ version: string }>("node_modules/statosphere/package.json").version,
  "@statosphere/ui": (JSON.parse(readFileSync(`${library}/packages/ui/package.json`, "utf8")) as { version: string }).version,
  ...Object.fromEntries(listed.map((name) => [name, version(name)])),
});

export const shadcn = (): { cli: string; registry: string; commit: string } => ({
  cli: version("shadcn"),
  registry: read<{ registry: string }>("bench/shadcn/taken.json").registry,
  commit: read<{ commit: string }>("docs/reference.json").commit,
});

export const today = (): string => new Date().toISOString().slice(0, 10);
