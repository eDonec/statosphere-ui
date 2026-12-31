import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { after, before, describe, test } from "node:test";
import { closure, fileOf } from "../../src/styles/used.js";
import { classesOfPage, classesOfScript, compile, missing, type Sheet } from "./sheet.ts";

const root = resolve(import.meta.dirname, "../../../..");
const site = join(import.meta.dirname, "site");
const source = join(root, "packages/ui/src");
const examples = ["examples", "charts"].map((folder) => join(root, "apps/www/src", folder));
const cases = join(root, "packages/ui/test/site/src/cases");
const styles = readdirSync(join(source, "styles")).flatMap((name) => /^style-(\w+)\.css$/.exec(name)?.[1] ?? []);
const text = (path: string) => readFileSync(path, "utf8");
const extra = {
  direction: 'import { DirectionProvider } from "@statosphere/ui/direction";\nexport const Example = () => <DirectionProvider direction="rtl"><p>A</p></DirectionProvider>;\n',
  toast: `export { Basic as Example } from "${join(cases, "toast").replaceAll("\\", "/")}";\n`,
};

type Page = { name: string; files: string[]; uses: string[]; tokens: string[]; texts: string[] };
let pages: Page[] = [];

const filesOf = (path: string) => {
  const found = new Set([path]);
  for (const at of found)
    for (const [, to] of text(at).matchAll(/from "((?:\.|\/|@\/|[A-Z]:)[^"]+)"/g)) {
      const base = to!.startsWith("@/") ? join(root, "apps/www/src", to!.slice(2)) : resolve(at, "..", to!);
      const next = [".tsx", ".ts", ""].map((end) => base + end).find(existsSync);
      if (next && !next.startsWith(source)) found.add(next);
    }
  return [...found];
};

const decode = (html: string) => html.replaceAll("&gt;", ">").replaceAll("&lt;", "<").replaceAll("&quot;", '"').replaceAll("&#39;", "'").replaceAll("&amp;", "&");

const scriptsOf = (html: string) => {
  const folder = join(site, "dist/_stato");
  const named = (from: string) => [...from.matchAll(/([\w.-]+\.js)\b/g)].map(([, name]) => name!).filter((name) => existsSync(join(folder, name)));
  const found = new Set(named(html));
  for (const name of found) for (const next of named(text(join(folder, name)))) found.add(next);
  return [...found].map((name) => text(join(folder, name)));
};

before(() => {
  const folder = join(site, "src/pages");
  rmSync(join(site, "src"), { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "_layout.tsx"), 'import { Head, type LayoutProps } from "statosphere";\nexport default ({ children }: LayoutProps) => (\n  <html lang="en">\n    <head>\n      <meta charset="utf-8" />\n      <Head><title>Example</title></Head>\n    </head>\n    <body>{children}</body>\n  </html>\n);\n');
  const write = (name: string, from: string, what: string, path: string) => {
    writeFileSync(join(folder, `${name}.tsx`), `import ${what} from "${from.replaceAll("\\", "/")}";\nexport default () => <Example />;\n`);
    const files = filesOf(path);
    const uses = files.flatMap((file) => [...text(file).matchAll(/["']@statosphere\/ui\/([^"']+)["']/g)].map(([, use]) => use!)).filter((use) => !use.startsWith("styles/"));
    pages.push({ name, files, uses: [...new Set(uses)].sort(), tokens: [], texts: [] });
  };
  for (const folder of examples)
    for (const file of readdirSync(folder).filter((name) => name.endsWith(".tsx"))) write(file.slice(0, -4), `../../../../../../../apps/www/src/${basename(folder)}/${file.slice(0, -4)}`, "Example", join(folder, file));
  mkdirSync(join(site, "src/extra"));
  for (const [name, code] of Object.entries(extra)) {
    writeFileSync(join(site, `src/extra/${name}.tsx`), code);
    write(`only-${name}`, `../extra/${name}`, "{ Example }", join(site, `src/extra/${name}.tsx`));
  }
  execFileSync(process.execPath, [join(root, "node_modules/statosphere/dist/cli/main.js"), "build", "--config", join(site, "stato.config.ts")], { cwd: root, stdio: "pipe" });
  pages = pages.filter(({ uses }) => uses.length > 0);
  for (const page of pages) {
    const html = decode(text(join(site, "dist", page.name, "index.html")));
    const scripts = scriptsOf(html);
    const inside = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(([, code]) => code!);
    page.texts = [html, ...scripts];
    page.tokens = [...new Set([...classesOfPage(html), ...[...inside, ...scripts].flatMap(classesOfScript)])];
  }
});
after(() => rmSync(join(site, "src"), { recursive: true, force: true }));

const gaps = async (style: string, whole: Sheet, some: readonly Page[], less: (path: string) => boolean = () => true) => {
  const wrong: string[] = [];
  for (const same of Map.groupBy(some, ({ uses }) => uses.join()).values()) {
    const small = await compile(style, [...closure(same[0]!.uses.map((name) => fileOf(name)!))].filter(less).concat(same.flatMap(({ files }) => files)));
    for (const { name, tokens, texts } of same) wrong.push(...missing(whole, small, tokens, texts).map((line) => `${name}: ${line}`));
  }
  return wrong;
};

describe("a page that imports some components has every style that the whole package gives it", () => {
  test("there is a page for every component", () => {
    const used = new Set(pages.flatMap(({ uses }) => uses));
    const all = readdirSync(join(source, "ui")).filter((name) => name.endsWith(".tsx")).map((name) => name.slice(0, -4));
    assert.deepEqual(all.filter((name) => !used.has(name)), []);
  });

  for (const style of styles)
    test(style, async () => {
      const whole = await compile(style, [source, ...pages.flatMap(({ files }) => files)]);
      assert.deepEqual(await gaps(style, whole, pages), []);
    });

  test("and a file that is left out shows", async () => {
    const whole = await compile("nova", [source, ...pages.flatMap(({ files }) => files)]);
    const dialog = pages.filter(({ name }) => name.startsWith("dialog-"));
    assert.ok((await gaps("nova", whole, dialog, (path) => !path.endsWith("button.tsx"))).length > 10);
  });
});
