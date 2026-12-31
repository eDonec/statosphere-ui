import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";
import { after, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { closure, fileOf, siteOf, sources } from "../../src/styles/used.js";

const source = realpathSync(fileURLToPath(new URL("../../src", import.meta.url)));
const temporary = realpathSync(mkdtempSync(join(tmpdir(), "used-")));
after(() => rmSync(temporary, { recursive: true, force: true }));

const files = (folder: string) => readdirSync(join(source, folder)).filter((name) => /\.tsx?$/.test(name));
const names = [
  ...files("ui").map((name) => name.replace(".tsx", "")),
  ...files("lib").map((name) => `lib/${name.replace(/\.tsx?$/, "")}`),
  ...files("hooks").map((name) => `hooks/${name.replace(".ts", "")}`),
  ...files("icons").map((name) => `icons/${name.replace(".tsx", "")}`),
  ...files("behaviours").filter((name) => name.endsWith(".client.ts")).map((name) => `behaviours/${name.replace(".client.ts", "")}`),
];

test("follows the imports of every export as esbuild does", async () => {
  const tried = names.filter((name) => fileOf(name));
  assert.ok(tried.length > 100);
  for (const name of tried) {
    const path = fileOf(name)!;
    const { metafile } = await build({ entryPoints: [path], bundle: true, write: false, metafile: true, packages: "external", format: "esm", platform: "node", jsx: "preserve", outdir: "out", logLevel: "silent", loader: { ".css": "empty" } });
    const found = closure([path]);
    const missing = Object.keys(metafile.inputs).map((input) => resolve(input)).filter((input) => !found.has(input));
    assert.deepEqual(missing, [], name);
  }
});

let count = 0;
type Tree = { [name: string]: string | Tree };
const write = (folder: string, tree: Tree) => {
  mkdirSync(folder, { recursive: true });
  for (const [name, inside] of Object.entries(tree))
    if (typeof inside === "string") {
      mkdirSync(dirname(join(folder, name)), { recursive: true });
      writeFileSync(join(folder, name), inside);
    } else write(join(folder, name), inside);
};
const link = (to: string, at: string) => {
  mkdirSync(dirname(at), { recursive: true });
  symlinkSync(to, at, "junction");
};

const button = 'import { Button } from "@statosphere/ui/button";';
const config = 'export default { site: "https://example.com" };';

function read(tree: Tree, { site = ".", links = [] as [string, string][] } = {}) {
  const folder = join(temporary, String(count++));
  write(folder, tree);
  for (const [to, at] of links) link(join(folder, to), join(folder, at));
  const told: string[] = [];
  const all = sources(() => join(folder, site), (line) => told.push(line));
  assert.ok(told.length <= 1 && told.every((line) => !line.includes("\n")));
  const isWhole = all.length === 1 && all[0]!.pattern === "**/*";
  assert.equal(isWhole, told.length === 1, "says why it takes all");
  return { told: told[0], names: isWhole ? undefined : all.map(({ base, pattern }) => relative(source, join(base, pattern)).replaceAll("\\", "/")) };
}

const finds = (result: ReturnType<typeof read>, ...expected: string[]) => {
  assert.equal(result.told, undefined);
  for (const name of expected) assert.ok(result.names!.includes(`ui/${name}.tsx`), name);
  assert.deepEqual(new Set(result.names), new Set([...closure(expected.map((name) => fileOf(name)!))].map((path) => relative(source, path).replaceAll("\\", "/"))));
};
const takesAll = (result: ReturnType<typeof read>, reason: string | RegExp) => {
  assert.equal(result.names, undefined);
  assert.match(result.told!, typeof reason === "string" ? new RegExp(reason.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) : reason);
};

describe("the components that a site uses", () => {
  test("are those that its files import, with what they import", () => {
    const result = read({ "stato.config.ts": config, src: { "pages/index.tsx": button, "parts/box.tsx": "export { Dialog } from '@statosphere/ui/dialog'" } });
    finds(result, "button", "dialog");
    assert.ok(result.names!.includes("lib/cn.ts"));
    assert.ok(!result.names!.includes("ui/calendar.tsx"));
  });

  test("are found in every form of an import", () => {
    finds(read({ "a.ts": 'const a = await import("@statosphere/ui/tabs");\nimport\n  "@statosphere/ui/card";\nexport * from `@statosphere/ui/badge`;' }), "tabs", "card", "badge");
  });

  test("are found outside src and in a hidden folder, and in the pages of Markdown", () => {
    finds(read({ ".generated/list.ts": button, "content/a.mdx": 'import { Card } from "@statosphere/ui/card"\n\nThe package `@statosphere/ui` and `@statosphere/ui/<component>`.' }), "button", "card");
  });

  test("do not count a style", () => {
    finds(read({ "a.tsx": `import "@statosphere/ui/styles/sonner.css";\n${button}` }), "button");
  });

  test("are found through a relative path into the package", () => {
    const folder = join(temporary, String(count));
    finds(read({ "src/a.tsx": `import { Card } from ${JSON.stringify(relative(join(folder, "src"), join(source, "ui/card")).replaceAll("\\", "/"))};` }), "card");
  });

  test("are found in a file outside the site that it imports, with an alias and without", () => {
    const shared = { "shared/a.tsx": button, "shared/b.tsx": 'import { Card } from "@statosphere/ui/card";', "shared/unused.md": "" };
    const workspace = { "package.json": '{ "workspaces": ["site"] }', ...shared };
    finds(read({ ...workspace, "site/src/i.tsx": 'import "../../shared/a";' }, { site: "site" }), "button");
    finds(read({ ...workspace, "site/tsconfig.json": '{ "compilerOptions": { /* a */ "paths": { "@shared/*": ["../shared/*"], }, }, }', "site/src/i.tsx": 'import "@shared/a";' }, { site: "site" }), "button", "card");
    finds(read({ ...workspace, "tsconfig.base.json": '{ "compilerOptions": { "baseUrl": ".", "paths": { "@shared/*": ["shared/*"] } } }', "site/tsconfig.json": '{ "extends": "../tsconfig.base.json" }' }, { site: "site" }), "button", "card");
    finds(read({ ...workspace, "tsconfig.base.json": '{ "compilerOptions": { "baseUrl": "." } }', "site/tsconfig.json": '{ "extends": ["../tsconfig.base"] }', "site/i.ts": 'import "shared/b";' }, { site: "site" }), "card");
  });

  test("are found in a package of the workspace, linked by npm or pnpm", () => {
    const tree = { "pnpm-workspace.yaml": "", "site/package.json": '{ "dependencies": { "parts": "workspace:*" } }', "site/a.ts": 'import "parts/box";', "parts/package.json": '{ "name": "parts", "devDependencies": { "@statosphere/ui": "*" } }', "parts/src/box.tsx": button };
    finds(read(tree, { site: "site", links: [["parts", "site/node_modules/parts"]] }), "button");
    finds(read(tree, { site: "site", links: [["parts", "node_modules/parts"]] }), "button");
  });

  test("are found in a package of npm that builds on this one, and in one that builds on that", () => {
    const outer = '{ "name": "outer", "dependencies": { "inner": "1" } }';
    const inner = '{ "name": "inner", "peerDependencies": { "@statosphere/ui": "*" } }';
    const at = { "package.json": '{ "dependencies": { "outer": "1" } }', "a.ts": 'import "outer";' };
    finds(read({ ...at, "node_modules/outer/package.json": outer, "node_modules/inner/package.json": inner, "node_modules/inner/dist/a.js": button }), "button");
    const store = "node_modules/.pnpm";
    finds(
      read(
        { ...at, [`${store}/outer@1/node_modules/outer/package.json`]: outer, [`${store}/inner@1/node_modules/inner/package.json`]: inner, [`${store}/inner@1/node_modules/inner/a.js`]: button },
        { links: [[`${store}/outer@1/node_modules/outer`, "node_modules/outer"], [`${store}/inner@1/node_modules/inner`, `${store}/outer@1/node_modules/inner`]] },
      ),
      "button",
    );
    takesAll(read({ ...at, "node_modules/outer/package.json": outer, "node_modules/inner/package.json": inner, "node_modules/inner/dist/a.js": "bundled" }), 'node_modules/inner/package.json has "@statosphere/ui"');
  });
});

describe("a site takes the styles of all components", () => {
  test("when a name is put together", () => {
    takesAll(read({ "src/a.ts": `${button}\nimport(\`@statosphere/ui/\${name}\`);` }), "src/a.ts has `@statosphere/ui/${name}`");
    takesAll(read({ "src/a.ts": 'import("@statosphere/ui/" + name);' }), 'src/a.ts has "@statosphere/ui/"');
    takesAll(read({ "src/a.ts": 'const at = "@statosphere/ui";' }), 'src/a.ts has "@statosphere/ui"');
  });

  test("when a name is not one of the package", () => {
    takesAll(read({ "src/a.ts": `${button}\nimport "@statosphere/ui/buton";` }), "@statosphere/ui/buton");
  });

  test("when the package has another name", () => {
    takesAll(read({ "tsconfig.json": '{ "compilerOptions": { "paths": { "ui/*": ["./node_modules/@statosphere/ui/src/ui/*"] } } }', "a.ts": button }), "tsconfig.json has");
    takesAll(read({ "package.json": '{ "imports": { "#ui/*": "@statosphere/ui/*" } }', "a.ts": button }), "package.json has");
    takesAll(read({ "package.json": '{ "dependencies": { "parts": "npm:@statosphere/ui@0.1.2" } }', "a.ts": button }), "package.json has");
    takesAll(read({ "stato.config.ts": 'export default { esbuildPlugins: [{ setup: (build) => { build.initialOptions.alias = { parts: "@statosphere/ui" }; } }] };', "a.ts": button }), "stato.config.ts has");
  });

  test("when it names a folder that holds more than the project", () => {
    takesAll(read({ "site/a.ts": `${button}\nimport(\`../other/\${name}\`);`, "other/a.ts": "" }, { site: "site" }), "a.ts has");
  });

  test("when a file cannot be read, or no component is found", () => {
    takesAll(read({ "tsconfig.json": "{ no }", "a.ts": button }), "tsconfig.json cannot be read");
    takesAll(read({ "src/a.ts": "" }), "imports a component");
  });

  test("as our own website does", () => {
    const told: string[] = [];
    const all = sources(() => fileURLToPath(new URL("../../../../apps/www", import.meta.url)), (line) => told.push(line));
    assert.equal(all[0]!.pattern, "**/*");
    assert.match(told[0]!, /because \S+ has [`"]/);
  });
});

test("only a single build of StatoSphere is a build", () => {
  const folder = join(temporary, String(count++));
  const main = join(folder, "node_modules/statosphere/run/start.js");
  write(folder, { "stato.config.ts": config, "deep/stato.config.ts": config, "deep/my.config.ts": config, "node_modules/statosphere/package.json": '{ "name": "statosphere", "bin": { "stato": "run/start.js" } }', "node_modules/statosphere/run/start.js": "", "node_modules/statosphere/run/other.js": "" });
  const of = (...rest: string[]) => siteOf(["node", main, ...rest], folder);
  assert.equal(of("build"), folder);
  assert.equal(of("build", "--level", "1", "--emit=headers", "--sourcemap", "--verbose", "--report", "json"), folder);
  assert.equal(of("build", "--config", "deep/my.config.ts"), join(folder, "deep"));
  assert.equal(of("build", "--config=deep/stato.config.ts"), join(folder, "deep"));
  for (const rest of [[], ["dev"], ["look", "/"], ["build", "--watch"], ["build", "--watch", "x"], ["build", "--new", "--watch"], ["--config", "x", "build"]]) assert.equal(of(...rest), undefined, rest.join(" "));
  for (const [rest, reason] of [[["build", "--new"], '"--new"'], [["build", "more"], '"more"'], [["build", "--config", "none.ts"], "none.ts"]] as const) {
    const told: string[] = [];
    assert.deepEqual(sources(() => of(...rest), (line) => told.push(line)), [{ base: source, pattern: "**/*" }]);
    assert.equal(told.length, 1);
    assert.ok(told[0]!.includes(reason), told[0]);
  }
  assert.equal(siteOf(["node", join(folder, "node_modules/statosphere/run/other.js"), "build"], folder), undefined);
  assert.equal(siteOf(["node"], folder), undefined);
  assert.deepEqual(sources(() => undefined, () => assert.fail()), [{ base: source, pattern: "**/*" }]);
  assert.equal(basename(source), "src");
});
