import { type Browser, chromium, type Page, webkit } from "@playwright/test";
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, resolve } from "node:path";
import { promisify } from "node:util";

interface Probe {
  report: string;
  name?: string;
  files: (code: string[]) => Record<string, string>;
  see: (page: Page, address: string) => Promise<unknown>;
  closed: unknown;
  refused?: RegExp;
  engine?: "webkit";
  opens?: false;
}

const usage = `node docs/upstream/probe.ts <version or .tgz of statosphere> [report ...]`;
const [given, ...wanted] = process.argv.slice(2);
if (!given) {
  console.error(usage);
  process.exit(2);
}

const reports = import.meta.dirname;
const root = resolve(reports, "../..");
const spec = given.endsWith(".tgz") ? resolve(given) : given;
const place = join(root, ".tmp/probe", spec.replace(/[^\w.-]+/g, "_").slice(-60));
const run = promisify(execFile);

const layout = `import type { LayoutProps } from "statosphere";
export default ({ children }: LayoutProps) => <html lang="en"><head><meta charset="utf-8" /><title>x</title><link rel="icon" href="data:," /></head><body>{children}</body></html>;
`;
const shared: Record<string, string> = {
  "src/pages/_layout.tsx": layout,
  "stato.config.ts": `import { defineConfig } from "statosphere";\nexport default defineConfig({ site: "https://example.com" });\n`,
  "package.json": `{ "type": "module", "private": true }\n`,
  "tsconfig.json": JSON.stringify({
    compilerOptions: { target: "esnext", lib: ["esnext", "dom", "dom.iterable"], module: "esnext", moduleResolution: "bundler", jsx: "preserve", jsxImportSource: "statosphere", types: ["statosphere"], strict: true, noEmit: true, skipLibCheck: true, allowImportingTsExtensions: true },
    include: ["src", "stato.config.ts"],
  }),
};

const page = ([code = ""]: string[]) => ({ "src/pages/index.tsx": code });
const component = (use: string) => ([code = ""]: string[]) => ({
  "src/components/c.tsx": code,
  "src/pages/index.tsx": `import { ${/^<(\w+)/.exec(use)?.[1]} } from "../components/c";\nexport default () => <main>${use}</main>;\n`,
});
const press = (on: Page, name: string) => on.getByRole("button", { name, exact: true }).first().click();

const early = async (on: Page, address: string) => {
  let release = () => {};
  const held = new Promise<void>((done) => (release = done));
  await on.route("**/*.js", (route) => held.then(() => route.continue()));
  await on.goto(address, { waitUntil: "commit" });
  await on.locator("input").click();
  release();
  await on.waitForTimeout(1000);
};

const probes: Probe[] = [
  {
    report: "bound-control-loses-early-input",
    files: ([, code = ""]) => component("<Page />")([code]),
    opens: false,
    see: async (on, address) => {
      await early(on, address);
      return [await on.locator("input").isChecked(), await on.locator("output").innerText()];
    },
    closed: [true, "on"],
  },
  { report: "children-string", files: page, see: (on) => on.locator("pre").evaluateAll((all) => all.map((one) => one.children.length)), closed: [2, 2] },
  { report: "context-value-from-state", files: component("<Demo />"), see: (on) => press(on, "Go").then(() => on.locator("span").innerText()), closed: "66" },
  { report: "function-child", files: page, see: (on) => on.locator("p").allInnerTexts(), closed: ["5 of 10", "5 of 10"] },
  {
    report: "function-child-beside-state",
    files: ([bar = "", index = ""]) => ({ "src/components/bar.tsx": bar, "src/pages/index.tsx": index }),
    see: async (on) => {
      await press(on, "Go on");
      return [await on.locator("[role=progressbar]").first().getAttribute("aria-valuenow"), await on.locator("span").innerText()];
    },
    closed: ["77", "3 of 10"],
  },
  {
    report: "function-of-the-root-in-a-row",
    files: ([list = "", index = ""]) => ({ "src/components/list.tsx": list, "src/pages/index.tsx": index }),
    see: (on) => press(on, "Remove the first").then(() => on.locator("[role=option]").allInnerTexts()),
    closed: ["Canada"],
  },
  {
    report: "function-props",
    files: component("<Page />"),
    see: async (on) => {
      for (let time = 0; time < 3; time++) await press(on, "Next");
      return [await on.locator("button").nth(1).innerText(), await on.locator("button").nth(1).isDisabled()];
    },
    closed: ["4", true],
  },
  { report: "handler-on-a-root-of-many", files: component("<Pager />"), see: (on) => on.locator("input").fill("25").then(() => on.locator("output").innerText()), closed: "25" },
  {
    report: "late-script-starts-late",
    files: () => ({
      "src/components/c.tsx": `export function Form() { let count = $state(1); return <p><button type="button" onClick={() => (count += 1)}>{count}</button></p>; }\n`,
      "src/pages/index.tsx": `import { Form } from "../components/c";\nexport default () => <main><button type="button" command="show-modal" commandfor="code">Get</button><dialog id="code"><Form load="idle" /></dialog></main>;\n`,
    }),
    opens: false,
    see: async (on, address) => {
      await on.addInitScript(() => Object.assign(window, { requestIdleCallback: undefined }));
      await on.goto(address);
      await press(on, "Get");
      await on.waitForTimeout(500);
      await on.locator("p button").click();
      return on.locator("p button").innerText();
    },
    closed: "2",
  },
  {
    report: "late-script-starts-late",
    name: "interact",
    files: () => ({
      "src/components/c.tsx": `export function Form() { let count = $state(1); return <p><button type="button" onClick={() => (count += 1)}>{count}</button></p>; }\n`,
      "src/pages/index.tsx": `import { Form } from "../components/c";\nexport default () => <main><button type="button" command="show-modal" id="get" commandfor="code">Get</button><dialog id="code"><Form load={{ interact: "get" }} /></dialog></main>;\n`,
    }),
    opens: false,
    see: async (on, address) => {
      await on.addInitScript(() => Object.assign(window, { requestIdleCallback: undefined }));
      await on.goto(address);
      await press(on, "Get");
      await on.waitForTimeout(500);
      await on.locator("p button").click();
      return on.locator("p button").innerText();
    },
    closed: "2",
  },
  {
    report: "live-prop-elsewhere-stops-a-row",
    files: ([row = "", index = "", other = ""]) => ({ "src/ui/row.tsx": row, "src/pages/index.tsx": index, "src/pages/other.tsx": other }),
    see: (on) => on.locator("input").fill("w").then(() => on.locator("tr:visible").allInnerTexts()),
    closed: ["two"],
    refused: /other\.tsx/,
  },
  {
    report: "live-root-without-element",
    files: component("<Page />"),
    see: async (on) => {
      await on.locator("select").evaluate((select: HTMLSelectElement) => {
        select.add(new Option("b", "b"));
        select.value = "b";
        select.dispatchEvent(new Event("change", { bubbles: true }));
      });
      return [await on.locator("p").innerText(), await on.locator("select").getAttribute("data-value")];
    },
    closed: ["b", "b"],
  },
  {
    report: "load-stops-at-the-outer-component",
    files: page,
    see: async (on) => {
      const first = await on.evaluate(() => performance.getEntriesByType("resource").filter(({ name }) => name.endsWith(".js")).length);
      await on.locator("output").scrollIntoViewIfNeeded();
      await on.waitForTimeout(500);
      await press(on, "2");
      return [first, await on.locator("output").innerText()];
    },
    closed: [0, "2"],
  },
  {
    report: "render-plain-element",
    files: ([code = ""]) => ({ "src/pages/index.tsx": code.replace('href="/x"', 'href="/"') }),
    see: async (on) => {
      const said: string[] = [];
      on.on("console", (message) => said.push(message.text()));
      const link = on.locator("a");
      const seen = [await link.getAttribute("data-slot"), await link.getAttribute("class"), await link.innerText()];
      await link.dispatchEvent("click");
      return [...seen, ...said];
    },
    closed: ["item", "underline flex gap-2", "Text", "part"],
  },
  ...[1, 2].map((at): Probe => ({
    report: "rest-props-through-context",
    name: at === 1 ? "handler" : "state",
    files: ([slot = "", ...uses]) => ({
      "src/components/slot.tsx": slot,
      "src/pages/index.tsx": `import { Button, Trigger } from "../components/slot";\n${uses[at - 1]}export default () => <main><Example /></main>;\n`,
    }),
    see: async (on) => {
      const said: string[] = [];
      on.on("console", (message) => said.push(message.text()));
      if (at === 2) return press(on, "Work").then(() => on.getByText("Open").isDisabled());
      return press(on, "Open").then(() => said);
    },
    closed: at === 1 ? ["open"] : true,
  })),
  {
    report: "root-chosen-by-fixed-prop",
    files: component("<Filter />"),
    see: async (on) => {
      await on.getByText("Open").click();
      return [await on.getByText("Open").getAttribute("aria-pressed"), await on.locator("a").innerText()];
    },
    closed: ["true", "Link"],
  },
  {
    report: "root-without-element",
    files: component("<Demo />"),
    see: async (on) => {
      const shown: boolean[] = [];
      const look = async () => {
        await on.waitForTimeout(100);
        shown.push(await on.locator("[popover]").isVisible());
      };
      await press(on, "Outside");
      await look();
      await on.keyboard.press("Escape");
      await look();
      await press(on, "Outside");
      await look();
      return shown;
    },
    closed: [true, false, true],
  },
  { report: "row-prop-that-decides-the-build", files: component('<Rows items={[{ id: "a", start: "x" }]} />'), see: (on) => on.locator("input").inputValue(), closed: "X" },
  {
    report: "row-prop-that-decides-the-build",
    name: "provider",
    files: ([, code = ""]) => component("<Menus />")([code]),
    see: (on) => press(on, "Next").then(() => on.locator("b").allInnerTexts()),
    closed: ["two", "three"],
  },
  {
    report: "state-undefined",
    files: component("<Picker />"),
    see: async (on) => {
      const first = await on.locator("button").innerText();
      await on.locator("button").click();
      return [first, await on.locator("button").innerText()];
    },
    closed: ["Pick a date", "2025-06-12"],
  },
  { report: "text-node-replaced", files: component("<Pick />"), engine: "webkit", see: (on) => on.locator("button").click().then(() => on.locator("output").innerText()), closed: "1" },
  { report: "unpassed-function-beside-context", files: page, see: (on) => press(on, "More").then(() => on.locator("span").innerText()), closed: "2" },
];

const codeOf = (report: string) => [...readFileSync(join(reports, `${report}.md`), "utf8").replaceAll("\r\n", "\n").matchAll(/^```tsx?[^\n]*\n([\s\S]*?)^```/gm)].map(([, code = ""]) => code);
const isOpen = (report: string) => existsSync(join(reports, `${report}.md`));
const all = readdirSync(reports).filter((file) => file.endsWith(".md")).map((file) => file.slice(0, -3)).filter((report) => wanted.length === 0 || wanted.includes(report));

rmSync(place, { recursive: true, force: true });
mkdirSync(place, { recursive: true });
writeFileSync(join(place, "package.json"), JSON.stringify({ private: true, dependencies: { statosphere: spec.endsWith(".tgz") ? `file:${spec.replaceAll("\\", "/")}` : spec } }));
await run("npm install --no-audit --no-fund", { cwd: place, shell: true });
const installed = join(place, "node_modules/statosphere");
const about = JSON.parse(readFileSync(join(installed, "package.json"), "utf8")) as { version: string; bin: { stato: string } };
const stato = join(installed, about.bin.stato);

const folderOf = ({ report, name }: Probe) => join(place, "sites", name ? `${report}-${name}` : report);
const refusal = (output: string) => {
  const codes = [...new Set(output.match(/^SS\d+/gm))].join(", ");
  const failed = /failed: (.+)/.exec(output)?.[1];
  return codes || failed || output.trim().split("\n").at(-1) || "no message";
};

const build = async (probe: Probe): Promise<string | undefined> => {
  const folder = folderOf(probe);
  for (const [file, code] of Object.entries({ ...shared, ...probe.files(codeOf(probe.report)) })) {
    mkdirSync(dirname(join(folder, file)), { recursive: true });
    writeFileSync(join(folder, file), code);
  }
  try {
    await run(process.execPath, [stato, "build"], { cwd: folder });
    return undefined;
  } catch (error) {
    const { stdout = "", stderr = "" } = error as { stdout?: string; stderr?: string };
    return `${stdout}\n${stderr}`;
  }
};

const types: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
const look = async (probe: Probe, browser: Browser): Promise<{ closed: boolean; saw: string }> => {
  const server = createServer(({ url = "/" }, response) => {
    const path = url.endsWith("/") ? `${url}index.html` : url;
    try {
      const body = readFileSync(join(folderOf(probe), "dist", path));
      response.setHeader("content-type", types[extname(path)] ?? "application/octet-stream").end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise<void>((done) => server.listen(0, done));
  const address = `http://localhost:${(server.address() as { port: number }).port}/`;
  const on = await browser.newPage();
  on.setDefaultTimeout(5000);
  const errors: string[] = [];
  on.on("pageerror", (error) => errors.push(String(error)));
  try {
    if (probe.opens !== false) {
      await on.goto(address);
      await on.waitForTimeout(300);
    }
    const seen = JSON.stringify(await probe.see(on, address));
    return { closed: seen === JSON.stringify(probe.closed) && errors.length === 0, saw: [seen, ...errors].join(" ") };
  } catch (error) {
    return { closed: false, saw: [String(error).split("\n")[0], ...errors].join(" ") };
  } finally {
    await on.close();
    server.close();
  }
};

const chosen = probes.filter(({ report }) => isOpen(report) && all.includes(report));
const rows: string[] = [];
const browsers = { chromium: await chromium.launch(), webkit: chosen.some(({ engine }) => engine === "webkit") ? await webkit.launch() : undefined };
for (const probe of chosen) {
  const output = await build(probe);
  const { closed, saw } = output === undefined ? await look(probe, browsers[probe.engine ?? "chromium"]!) : { closed: probe.refused?.test(output) ?? false, saw: refusal(output) };
  const name = probe.name ? `${probe.report} (${probe.name})` : probe.report;
  rows.push(`| ${name} | ${closed ? "closed" : "still there"} | ${saw.replaceAll("|", "\\|")} | ${probe.refused ? "or a message that names the cause" : JSON.stringify(probe.closed)} |`);
}
await browsers.chromium.close();
await browsers.webkit?.close();
for (const report of all) if (!chosen.some((probe) => probe.report === report)) rows.push(`| ${report} | no probe | | |`);

console.log([`statosphere ${about.version}`, "", "| Report | State | Seen | Closed when |", "| --- | --- | --- | --- |", ...rows.sort()].join("\n"));
