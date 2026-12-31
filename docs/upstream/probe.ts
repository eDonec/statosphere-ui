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

const press = (on: Page, name: string) => on.getByRole("button", { name, exact: true }).first().click();

const slow = async (on: Page, address: string) => {
  await on.route("**/*.js", (route) => new Promise((done) => setTimeout(done, 150)).then(() => route.continue()));
  await on.goto(address);
  await on.waitForTimeout(1000);
};

const probes: Probe[] = [
  {
    report: "behaviour-in-a-condition",
    files: ([root = "", watch = ""]) => ({ "src/components/root.tsx": root, "src/components/watch.client.ts": watch, "src/pages/index.tsx": `import { Root } from "../components/root";\nexport default () => <main><Root /></main>;\n` }),
    see: (on) => press(on, "Remove").then(() => on.title()),
    closed: "stopped",
  },
  {
    report: "first-press-on-a-late-part",
    name: "click",
    files: ([press = "", index = ""]) => ({ "src/components/press.tsx": press, "src/pages/index.tsx": index }),
    opens: false,
    see: async (on, address) => {
      await slow(on, address);
      await on.locator("button").evaluate((button) => button.scrollIntoView({ block: "center" }));
      await on.locator("button").click();
      await on.waitForTimeout(1000);
      return on.locator("button").innerText();
    },
    closed: "1",
  },
  {
    report: "first-press-on-a-late-part",
    name: "key",
    files: ([, , menu = "", script = ""]) => ({ "src/components/menu.tsx": menu, "src/components/menu.client.ts": script, "src/pages/index.tsx": `import { Menu } from "../components/menu";\nexport default () => <main><Menu /></main>;\n` }),
    opens: false,
    see: async (on, address) => {
      await slow(on, address);
      await on.locator("#open").focus();
      await on.keyboard.press("ArrowDown");
      await on.waitForTimeout(1000);
      return on.evaluate(() => document.activeElement!.textContent);
    },
    closed: "Copy",
  },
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
    report: "fixed-part-with-a-function-ships-script",
    files: ([parts = "", fixed = "", live = ""]) => ({ "src/parts.tsx": parts, "src/pages/index.tsx": fixed, "src/pages/live.tsx": live }),
    see: (on) => on.locator('script[type="module"]').count(),
    closed: 0,
  },
  {
    report: "component-in-a-pattern-of-a-list",
    files: ([code = ""]) => ({ "src/pages/index.tsx": code }),
    see: (on) => on.locator("ul").click().then(() => on.locator("i").allTextContents()),
    closed: ["a1", "b1"],
  },
  {
    report: "part-that-returns-only-null",
    files: ([code = ""]) => ({ "src/pages/index.tsx": code }),
    see: (on) => on.locator("main").count(),
    closed: 1,
  },
  {
    report: "context-beside-a-function",
    files: ([both = "", page = ""]) => ({ "src/both.ts": both, "src/pages/index.tsx": page }),
    see: (on) => on.locator("button").click().then(() => on.locator("button").textContent()),
    closed: "100%",
  },
  {
    report: "fixed-list-refused-for-a-live-one",
    files: ([list = "", fixed = "", live = ""]) => ({ "src/list.tsx": list, "src/pages/index.tsx": fixed, "src/pages/live.tsx": live }),
    see: (on) => on.locator("li").allTextContents(),
    closed: ["other", "second"],
  },
  {
    report: "derived-list-beside-a-live-prop",
    files: ([list = "", index = ""]) => ({ "src/list.tsx": list, "src/pages/index.tsx": index }),
    see: (on) => press(on, "Next").then(() => on.locator("li:visible").allTextContents()),
    closed: ["4"],
  },
  {
    report: "optional-function-beside-a-live-list",
    files: ([list = "", fixed = "", live = ""]) => ({ "src/list.tsx": list, "src/pages/index.tsx": fixed, "src/pages/live.tsx": live }),
    see: (on) => on.locator("li b").allTextContents(),
    closed: ["0", "1"],
  },
  {
    report: "optional-function-in-a-live-row",
    files: ([list = "", index = ""]) => ({ "src/list.tsx": list, "src/pages/index.tsx": index }),
    see: async (on) => {
      const before = await on.locator("li:not([hidden]) b").allTextContents();
      await press(on, "Next");
      return [before, await on.locator("li:not([hidden]) b").allTextContents()];
    },
    closed: [["1"], ["2"]],
  },
  {
    report: "passed-on-before-it-arrives",
    files: ([list = "", index = "", live = ""]) => ({ "src/parts/list.tsx": list, "src/pages/index.tsx": index, "src/pages/live.tsx": live }),
    see: async (on) => {
      const before = await on.locator("p").innerText();
      await press(on, "First");
      return [before, await on.locator("p").innerText()];
    },
    closed: ["1 of 2", "0 of 2"],
  },
  {
    report: "chosen-function-called-with-a-spread",
    files: ([list = "", index = "", live = ""]) => ({ "src/parts/list.tsx": list, "src/pages/index.tsx": index, "src/pages/live.tsx": live }),
    see: (on) => on.locator("li b").allTextContents(),
    closed: ["1", "2"],
  },
];

const codeOf = (report: string) => [...readFileSync(join(reports, `${report}.md`), "utf8").replaceAll("\r\n", "\n").matchAll(/^```(?:tsx?|css)[^\n]*\n([\s\S]*?)^```/gm)].map(([, code = ""]) => code);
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
  const { closed, saw } = output === undefined ? await look(probe, browsers[probe.engine ?? "chromium"]!) : { closed: false, saw: refusal(output) };
  const name = probe.name ? `${probe.report} (${probe.name})` : probe.report;
  rows.push(`| ${name} | ${closed ? "closed" : "still there"} | ${saw.replaceAll("|", "\\|")} | ${JSON.stringify(probe.closed)} |`);
}
await browsers.chromium.close();
await browsers.webkit?.close();
for (const report of all) if (!chosen.some((probe) => probe.report === report)) rows.push(`| ${report} | no probe | | |`);

console.log([`statosphere ${about.version}`, "", "| Report | State | Seen | Closed when |", "| --- | --- | --- | --- |", ...rows.sort()].join("\n"));
