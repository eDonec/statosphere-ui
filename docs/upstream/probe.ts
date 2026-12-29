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

const slow = async (on: Page, address: string) => {
  await on.route("**/*.js", (route) => new Promise((done) => setTimeout(done, 150)).then(() => route.continue()));
  await on.goto(address);
  await on.waitForTimeout(1000);
};

const [, anchors = ""] = /^```css\n([\s\S]*?)^```/m.exec(readFileSync(join(import.meta.dirname, "rest-props-through-context.md"), "utf8").replaceAll("\r\n", "\n")) ?? [];

const probes: Probe[] = [
  {
    report: "behaviour-in-a-condition",
    files: ([root = "", watch = ""]) => ({ "src/components/root.tsx": root, "src/components/watch.client.ts": watch, "src/pages/index.tsx": `import { Root } from "../components/root";\nexport default () => <main><Root /></main>;\n` }),
    see: (on) => press(on, "Remove").then(() => on.title()),
    closed: "stopped",
  },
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
    report: "function-child-given-state",
    files: ([root = "", index = ""]) => ({ "src/components/root.tsx": root, "src/pages/index.tsx": index }),
    see: async (on) => {
      const seen = [await on.locator("p").innerText()];
      for (const name of ["One", "Two"]) seen.push(await press(on, name).then(() => on.locator("p").innerText()));
      return seen;
    },
    closed: ["Chosen", "Chosen one", "Chosen two"],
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
  {
    report: "handler-elsewhere-stops-a-render",
    files: ([trigger = "", index = ""]) => ({ "src/trigger.tsx": trigger, "src/pages/index.tsx": index }),
    see: async (on) => {
      const said = on.waitForEvent("console", { timeout: 2000 });
      await press(on, "Menu");
      return [await said.then((message) => message.text()), await on.locator("button").allInnerTexts()];
    },
    closed: ["open", ["Menu", "Team"]],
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
    report: "live-prop-elsewhere-stops-a-row",
    files: ([row = "", index = "", other = ""]) => ({ "src/ui/row.tsx": row, "src/pages/index.tsx": index, "src/pages/other.tsx": other }),
    see: (on) => on.locator("input").fill("w").then(() => on.locator("tr:visible").allInnerTexts()),
    closed: ["two"],
    refused: /other\.tsx/,
  },
  ...[0, 1].map((at): Probe => ({
    report: "render-plain-element",
    ...(at === 1 && { name: "Slot" }),
    files: (all) => ({ "src/pages/index.tsx": all[at]!.replace('href="/x"', 'href="/"') }),
    see: async (on) => {
      const said: string[] = [];
      on.on("console", (message) => said.push(message.text()));
      const link = on.locator("a");
      const seen = [await link.getAttribute("data-slot"), await link.getAttribute("class"), await link.innerText()];
      await link.dispatchEvent("click");
      return [...seen, ...said];
    },
    closed: ["item", "underline flex gap-2", "Text", "part"],
  })),
  ...(["handler", "state", "Slot, handler", "Slot, state", "Slot, function", "Slot, two parts", "Slot, two parts, own properties"] as const).map((name, at): Probe => ({
    report: "rest-props-through-context",
    name,
    files: (all) => ({
      "src/components/slot.tsx": at < 6 ? all[at < 2 ? 0 : 3]! : all[3]!.replace("anchor-name: --tip", "--a-tip: --tip").replace("anchor-name: --menu", "--a-menu: --menu"),
      "src/pages/index.tsx": `import { ${at < 2 ? "Button, Trigger" : "Button, Menu, Tip, Trigger"} } from "../components/slot";\n${at < 6 ? "" : 'import "../anchors.css";\n'}${all[[1, 2, 1, 2, 4, 5, 5][at]!]}export default () => <main><Example /></main>;\n`,
      ...(at === 6 && { "src/anchors.css": anchors }),
    }),
    see: async (on) => {
      const said: string[] = [];
      on.on("console", (message) => said.push(message.text()));
      const open = on.getByText("Open");
      if (name.endsWith("state")) return press(on, "Work").then(() => open.isDisabled());
      await open.click();
      if (at < 5) return said;
      return [...said, await open.getAttribute("aria-haspopup"), await open.getAttribute("data-tip"), await open.evaluate((one) => getComputedStyle(one).getPropertyValue("anchor-name"))];
    },
    closed: name.endsWith("state") ? true : at < 5 ? ["open"] : ["open", "menu", "open", "--menu, --tip"],
  })),
  { report: "row-prop-that-decides-the-build", files: component('<Rows items={[{ id: "a", start: "x" }]} />'), see: (on) => on.locator("input").inputValue(), closed: "X" },
  {
    report: "spread-object-hides-an-unset-prop",
    files: page,
    see: async (on) => {
      const said = on.waitForEvent("console", { timeout: 2000 });
      await on.locator("[role=dialog]").press("a");
      return (await said).text();
    },
    closed: "key",
  },
  {
    report: "spread-object-hides-an-unset-prop",
    name: "beside state",
    files: ([parts = "", wrapped = ""]) => page([parts.slice(0, parts.indexOf("const own")) + wrapped]),
    see: async (on) => {
      const next = on.locator("[data-slot=next]");
      const before = await next.getAttribute("aria-disabled");
      await press(on, "Work");
      return [before, await next.getAttribute("aria-disabled")];
    },
    closed: ["false", "true"],
  },
  { report: "text-node-replaced", files: component("<Pick />"), engine: "webkit", see: (on) => on.locator("button").click().then(() => on.locator("output").innerText()), closed: "1" },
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
