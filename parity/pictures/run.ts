import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve } from "node:path";
import { type AddressInfo } from "node:net";
import { parseArgs } from "node:util";
import { type Browser, chromium, type Page } from "@playwright/test";
import { buildOurs, dist } from "./ours.ts";
import { referencePage } from "./reference.ts";

const { positionals: names, values } = parseArgs({
  allowPositionals: true,
  options: {
    style: { type: "string", default: "nova" },
    dark: { type: "boolean", default: false },
    both: { type: "boolean", default: false },
    open: { type: "boolean", default: false },
    rtl: { type: "boolean", default: false },
    click: { type: "string", multiple: true, default: [] },
    right: { type: "string", multiple: true, default: [] },
    hover: { type: "string", multiple: true, default: [] },
    press: { type: "string", multiple: true, default: [] },
    width: { type: "string", default: "800" },
    height: { type: "string", default: "600" },
    skip: { type: "boolean", default: false },
  },
});

if (names.length === 0) {
  console.log(`npm run pictures -- <example>... [--style nova,luma|all] [--dark|--both] [--rtl] [--open] [--click "Open"] [--right "Area"] [--hover "Item"] [--press ArrowDown] [--width 800] [--height 600] [--skip]

Builds examples of apps/www/src/examples, or of apps/www/src/previews, and the same ones of the reference, and puts their pictures side by side in .tmp/pictures.
--style takes several styles, or all. --both looks in light and in dark. --rtl turns both pages from right to left. --open presses the first control that opens something.
--click, --right (the right button), --hover and --press run in both pages first, in this order. --skip leaves out the build of ours.`);
  process.exit(1);
}

const pictures = resolve(import.meta.dirname, "../../apps/www/public");
const folder = resolve(import.meta.dirname, "../../.tmp/pictures");
mkdirSync(folder, { recursive: true });
const styles = values.style === "all" ? readdirSync(resolve(import.meta.dirname, "../../packages/ui/src/styles")).flatMap((file) => /^style-(.+)\.css$/.exec(file)?.[1] ?? []) : values.style.split(",");
const themes = values.both ? [false, true] : [values.dark];
if (!values.skip) buildOurs(names, styles, values.rtl);

const viewport = { width: Number(values.width), height: Number(values.height) };
const centred = "display:flex;min-height:100vh;align-items:center;justify-content:center;padding:2.5rem;margin:0";
const shellOf = (style: string): string => `<!doctype html><html lang="en"${values.rtl ? ' dir="rtl"' : ""} class="style-${style}"><head><meta charset="utf-8"><title>Reference</title><!--head--></head><body><main><!--main--></main></body></html>`;
const types: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
const references = new Map<string, string>();

const server = createServer(async (request, response) => {
  const path = new URL(request.url!, "http://localhost").pathname;
  const reference = references.get(path);
  try {
    const file = path.endsWith("/") ? `${path}index.html` : path;
    response.writeHead(200, { "content-type": reference ? types[".html"] : (types[extname(file)] ?? "application/octet-stream") }).end(reference ?? (await readFile(`${dist}${file}`).catch(() => readFile(`${pictures}${file}`))));
  } catch {
    response.writeHead(404).end();
  }
}).listen(0);
const origin = `http://localhost:${(server.address() as AddressInfo).port}`;

async function prepare(browser: Browser, path: string, dark: boolean): Promise<{ page: Page; picture: Buffer; tree: string }> {
  const page = await browser.newPage({ bypassCSP: true, viewport, colorScheme: dark ? "dark" : "light" });
  page.setDefaultTimeout(5000);
  page.on("pageerror", (error) => console.error(`${path}: ${error}`));
  await page.goto(`${origin}${path}`, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: `main{${centred}}*{caret-color:transparent!important}` });
  if (dark) await page.evaluate(() => document.documentElement.classList.add("dark"));
  const at = (name: string) => page.locator("button,a,input,[role]").filter({ visible: true }).and(page.getByText(name).or(page.getByLabel(name)).or(page.getByPlaceholder(name)).or(page.getByRole("button", { name })).or(page.getByRole("combobox", { name })).or(page.locator("button,[role]").filter({ hasText: name }))).first();
  const opener = page.locator("[aria-haspopup],[role=combobox]").filter({ visible: true }).first();
  if (values.open && (await opener.count()) > 0) await opener.click();
  for (const name of values.click) await at(name).click();
  for (const name of values.right) await page.getByText(name).filter({ visible: true }).first().click({ button: "right" });
  for (const name of values.hover) await at(name).hover();
  for (const key of values.press) await page.keyboard.press(key);
  await page.waitForTimeout(500);
  const modal = page.locator("dialog:modal").last();
  return { page, picture: await page.screenshot(), tree: await ((await modal.count()) > 0 ? modal : page.locator("body")).ariaSnapshot() };
}

const depth = (line: string): number => line.search(/\S/);

function plain(tree: string): string {
  const seen = tree.split("\n").filter((line) => !/^\s*- img$/.test(line));
  const kept = seen.filter((line, index) => {
    const [, said] = /^\s*- text: (.*)$/.exec(line) ?? [];
    return !said || !seen.slice(0, index).findLast((other) => depth(other) < depth(line))?.includes(said);
  });
  return kept.map((line, index) => (line.endsWith(":") && depth(kept[index + 1] ?? "") <= depth(line) ? line.slice(0, -1) : line)).join("\n");
}

async function compare(browser: Browser, name: string, style: string, dark: boolean): Promise<void> {
  const [ours, theirs] = [await prepare(browser, `/${style}/${name}/`, dark), await prepare(browser, `/reference/${style}/${name}`, dark)];
  const sheet = await browser.newPage({ viewport: { width: viewport.width * 3 + 40, height: viewport.height + 40 } });
  const image = (picture: Buffer): string => `data:image/png;base64,${picture.toString("base64")}`;
  await sheet.setContent(
    `<style>body{margin:0;display:flex;gap:20px;font:16px system-ui;background:#888}figure{margin:0}canvas,img{display:block}</style>
<figure>ours<img id="a" src="${image(ours.picture)}"></figure><figure>shadcn<img id="b" src="${image(theirs.picture)}"></figure><figure>difference<canvas width="${viewport.width}" height="${viewport.height}"></canvas></figure>`,
    { waitUntil: "load" },
  );
  const changed = await sheet.evaluate(() => {
    const canvas = document.querySelector("canvas")!;
    const context = canvas.getContext("2d", { willReadFrequently: true })!;
    const [a, b] = ["a", "b"].map((id) => {
      context.drawImage(document.getElementById(id) as HTMLImageElement, 0, 0);
      return context.getImageData(0, 0, canvas.width, canvas.height);
    }) as [ImageData, ImageData];
    let count = 0;
    for (let index = 0; index < a.data.length; index += 4) {
      const far = Math.max(...[0, 1, 2].map((part) => Math.abs(a.data[index + part]! - b.data[index + part]!)));
      if (far > 24) count += 1;
      a.data.set(far > 24 ? [255, 0, 0, 255] : [255, 255, 255, 255], index);
    }
    context.putImageData(a, 0, 0);
    return count;
  });
  const file = `${folder}/${name}-${style}${dark ? "-dark" : ""}${values.rtl ? "-rtl" : ""}.png`;
  writeFileSync(file, await sheet.screenshot());
  console.log(`${name} ${style}${dark ? " dark" : ""}${values.rtl ? " rtl" : ""}: ${changed} pixels differ, ${file}`);
  if (plain(ours.tree) !== plain(theirs.tree)) console.log(`accessibility tree of ours:\n${plain(ours.tree)}\nof shadcn's:\n${plain(theirs.tree)}`);
  await Promise.all([sheet.close(), ours.page.close(), theirs.page.close()]);
}

const browser = await chromium.launch();
try {
  for (const style of styles)
    for (const name of names) {
      references.set(`/reference/${style}/${name}`, await referencePage(name, style, shellOf(style)));
      for (const dark of themes)
        await compare(browser, name, style, dark).catch((error: Error) => {
          process.exitCode = 1;
          console.error(`${name} ${style}${dark ? " dark" : ""}: ${error.message}`);
        });
    }
} finally {
  await browser.close();
  server.close();
}
