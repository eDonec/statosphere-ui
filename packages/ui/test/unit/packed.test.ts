import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const highlights = /^(lib\/highlighter|lib\/highlight-code|hooks\/use-highlighted-code)$/;

const folderOf = (name: string): string => {
  const folder = createRequire(join(root, "package.json")).resolve.paths(name)?.map((path) => join(path, name)).find((path) => existsSync(path));
  assert.ok(folder, `${name} is not installed`);
  return folder;
};

const exportsOf = (folder: string): string[] => {
  const manifest = JSON.parse(readFileSync(join(folder, "package.json"), "utf8")) as { exports: Record<string, string> };
  return Object.entries(manifest.exports).flatMap(([name, target]) => {
    if (target.includes("/styles/")) return [];
    if (!name.includes("*")) return [name.slice(2)];
    const [place, end] = target.split("*") as [string, string];
    return readdirSync(join(folder, place))
      .filter((file) => file.endsWith(end) && !(end === ".ts" && file.endsWith(".client.ts")))
      .map((file) => name.slice(2).replace("*", file.slice(0, -end.length)));
  });
};

describe("the packed files in a site of a user", () => {
  const folder = mkdtempSync(join(tmpdir(), "statosphere-ui-packed-"));
  const modules = join(folder, "node_modules");
  const own = join(modules, "@statosphere/ui");
  let names: string[] = [];

  const link = (name: string) => {
    mkdirSync(dirname(join(modules, name)), { recursive: true });
    symlinkSync(folderOf(name), join(modules, name), "junction");
  };
  const check = (imports: string[]) => {
    const lines = imports.map((name, index) => `import * as part${index} from "@statosphere/ui/${name}";`);
    writeFileSync(join(folder, "src/all.ts"), `${lines.join("\n")}\nexport default [${imports.map((_, index) => `part${index}`).join(", ")}];\n`);
    const { status, stdout, stderr } = spawnSync(process.execPath, [join(modules, "statosphere/dist/cli/main.js"), "check"], { cwd: folder, encoding: "utf8" });
    return { status, output: stdout + stderr };
  };

  before(() => {
    mkdirSync(own, { recursive: true });
    mkdirSync(join(folder, "src/pages"), { recursive: true });
    execFileSync("npm", ["pack", "--ignore-scripts", "--pack-destination", `"${folder}"`], { cwd: root, shell: true, stdio: "pipe" });
    const tarball = readdirSync(folder).find((file) => file.endsWith(".tgz"))!;
    execFileSync("tar", ["-xzf", tarball, "-C", "node_modules/@statosphere/ui", "--strip-components=1"], { cwd: folder });
    for (const name of ["statosphere", "cn", "tw-animate-css", "@types/node"]) link(name);
    writeFileSync(join(folder, "package.json"), JSON.stringify({ name: "site", type: "module", dependencies: { statosphere: "*" } }));
    copyFileSync(join(root, "../cli/templates/site/tsconfig.json"), join(folder, "tsconfig.json"));
    writeFileSync(join(folder, "stato.config.ts"), `import { defineConfig } from "statosphere";\n\nexport default defineConfig({ site: "https://example.com" });\n`);
    writeFileSync(join(folder, "src/pages/index.tsx"), "export default () => <p>Page</p>;\n");
    names = exportsOf(own);
  });

  after(() => rmSync(folder, { recursive: true, force: true }));

  it("have no type error without shiki, for a site that highlights no code", () => {
    assert.ok(names.length >= 143, `${names.length} exports`);
    const { status, output } = check(names.filter((name) => !highlights.test(name)));
    assert.equal(status, 0, output);
  });

  it("miss only shiki in a site that highlights code without it", () => {
    const { status, output } = check(names);
    assert.notEqual(status, 0);
    const faults = output.replaceAll("\\", "/").split("\n").filter((line) => /: (TS|SS)\d+: /.test(line));
    assert.ok(faults.some((line) => line.includes("'shiki/core'")), output);
    assert.deepEqual(faults.filter((line) => !line.includes("/src/lib/highlighter.ts:")), []);
  });

  it("have no type error with shiki", () => {
    link("shiki");
    const { status, output } = check(names);
    assert.equal(status, 0, output);
  });
});
