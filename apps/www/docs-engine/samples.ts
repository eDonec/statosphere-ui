import { spawnSync } from "node:child_process";
import { cpSync, existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, posix, relative } from "node:path";
import { fileURLToPath } from "node:url";

const site = join(dirname(fileURLToPath(import.meta.url)), "..");
const target = join(site, ".tmp/samples");
const fence = /^( *)(`{3,})(tsx?|css)([^\n]*)\n([\s\S]*?)^\1\2 *$/gm;
const wanted = process.argv.slice(2);

const local = (file: string, wanted: string): string => {
  if (wanted.startsWith("@/components/ui/")) return `@statosphere/ui/${wanted.slice("@/components/ui/".length)}`;
  if (wanted === "@/lib/utils") return "@statosphere/ui/lib/cn";
  const shared = wanted.replace("@/lib/", "");
  if (wanted.startsWith("@/lib/") && existsSync(join(site, "../../packages/ui/src/lib", `${shared}.ts`))) return `@statosphere/ui/lib/${shared}`;
  const path = posix.relative(posix.dirname(file), wanted.replace("@/", "src/"));
  return path.startsWith(".") ? path : `./${path}`;
};

const place = (file: string, code: string): string =>
  code.replace(/(from |import )"(@\/[^"]+)"/g, (_, before: string, path: string) => `${before}"${local(file, path)}"`);

rmSync(target, { recursive: true, force: true });
mkdirSync(join(target, "src/pages"), { recursive: true });
writeFileSync(join(target, "src/pages/index.tsx"), "export default () => <p />;\n");
writeFileSync(join(target, "package.json"), JSON.stringify({ name: "samples", private: true, type: "module" }));
writeFileSync(join(target, "stato.config.ts"), 'export default { site: "https://example.com" };\n');
writeFileSync(join(target, "tsconfig.json"), JSON.stringify({ extends: relative(target, join(site, "../../tsconfig.json")).replaceAll("\\", "/"), include: ["src"] }));

let count = 0;
for (const page of globSync("content/docs/**/*.mdx", { cwd: site }).map((path) => path.replaceAll("\\", "/")).sort()) {
  if (page.includes("/changelog/2") && !page.includes("statosphere")) continue;
  if (wanted.length > 0 && !wanted.some((part) => page.includes(part))) continue;
  const name = page.slice("content/docs/".length, -".mdx".length).replace(/[()]/g, "").replaceAll("/", "-");
  let version = 1;
  let folder = join(target, "src", name);
  const written = new Set<string>();
  for (const [, , , language = "", meta = "", code = ""] of readFileSync(join(site, page), "utf8").replaceAll("\r\n", "\n").matchAll(fence)) {
    if (/\bfragment\b/.test(meta) || (language !== "css" && !/^(import|export) /m.test(code))) continue;
    const given = /title="([^"]+)"/.exec(meta)?.[1];
    if (given === undefined && code.replace(/^import [\s\S]*?from "[^"]+";?$/gm, "").trim() === "") continue;
    const title = given === undefined ? `src/sample-${count + 1}.${language}` : /(?:^|\/)(src\/.+)$/.exec(given)?.[1];
    if (!title) continue;
    if (written.has(title)) {
      version += 1;
      const next = join(target, "src", `${name}-${version}`);
      cpSync(folder, next, { recursive: true });
      folder = next;
      written.clear();
    }
    written.add(title);
    const path = join(folder, title);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, language === "css" ? "" : place(title, code));
    count += 1;
  }
}

const bin = [join(site, "node_modules/statosphere"), join(site, "../../node_modules/statosphere")].find((path) => existsSync(path)) ?? "";
const { status } = spawnSync(process.execPath, [join(bin, "dist/cli/main.js"), "check"], { cwd: target, stdio: "inherit" });
console.log(`${count} samples`);
process.exitCode = status ?? 1;
