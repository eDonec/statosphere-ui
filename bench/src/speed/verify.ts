import type { Browser } from "@playwright/test";
import { start as launch } from "./browser.ts";
import { made } from "./pages.ts";
import { open, take } from "./sample.ts";
import { scenarios } from "./scenarios.ts";
import { serve } from "./server.ts";

interface Event {
  name: string;
  ph: string;
  ts: number;
  dur?: number;
  pid: number;
  args: { snapshot?: string };
}

const wanted = process.argv.slice(2);
const checked: readonly (readonly [string, string])[] = [["dialog", "[data-slot=dialog-content]"], ["popover", "[data-slot=popover-content]"], ["select", "[data-slot=select-content]"], ["dropdown-menu", "[data-slot=dropdown-menu-content]"], ["tooltip", "[data-slot=tooltip-content]"], ["sheet", "[data-slot=sheet-content]"]];
const rounds = 5;

async function firstChange(browser: Browser, before: string, after: readonly string[], box: { x: number; y: number; width: number; height: number }): Promise<number> {
  const page = await browser.newPage();
  const found = await page.evaluate(
    async ({ before, after, box }) => {
      const read = async (data: string): Promise<Uint8ClampedArray> => {
        const image = new Image();
        image.src = `data:image/jpeg;base64,${data}`;
        await image.decode();
        const scale = image.width / 1280;
        const canvas = new OffscreenCanvas(image.width, image.height).getContext("2d")!;
        canvas.drawImage(image, 0, 0);
        return canvas.getImageData(box.x * scale, box.y * scale, Math.max(1, box.width * scale), Math.max(1, box.height * scale)).data;
      };
      const own = await read(before);
      for (const [index, one] of after.entries()) {
        const data = await read(one);
        let sum = 0;
        for (let at = 0; at < data.length; at += 1) sum += Math.abs(data[at]! - own[at]!);
        if (sum / data.length > 0.35) return index;
      }
      return -1;
    },
    { before, after: [...after], box },
  );
  await page.close();
  return found;
}

const servers = { ours: await serve(`${made}/ours`), theirs: await serve(`${made}/theirs`) };
const { browser } = await launch();
const { browser: reader } = await launch(true);
console.log("Milliseconds from the input: the benchmark's end, the moment the trace says that frame was handed to the compositor, and the first picture of the trace in which the place of the popup has changed.\n");
try {
  for (const [name, content] of checked.filter(([name]) => wanted.length === 0 || wanted.includes(name)))
    for (const side of ["ours", "theirs"] as const)
      for (let round = 0; round < rounds; round += 1) {
        const page = await open(browser, { name: side, address: servers[side].address }, name, "slowed");
        await browser.startTracing(page, { screenshots: true, categories: ["blink.user_timing", "disabled-by-default-devtools.screenshot", "devtools.timeline", "disabled-by-default-devtools.timeline"] });
        const { took, frames } = await take(page, { ...scenarios[name]![0]!, after: [] }, "first");
        const box = await page.locator(content).filter({ visible: true }).first().boundingBox();
        const { traceEvents } = JSON.parse((await browser.stopTracing()).toString()) as { traceEvents: Event[] };
        const measure = traceEvents.find((event) => event.name === "bench" && event.ph === "b");
        const start = measure?.ts;
        const commit = traceEvents.filter((event) => event.name === "Commit" && event.pid === measure?.pid && event.ts >= start! + took * 1000 - 100).sort((a, b) => a.ts - b.ts)[0];
        const pictures = traceEvents.filter((event) => event.name === "Screenshot" && event.args.snapshot).sort((a, b) => a.ts - b.ts);
        if (!start || !box || !commit) throw new Error(`${name}: the trace has no measure`);
        const before = pictures.findLast(({ ts }) => ts <= start);
        const after = pictures.filter(({ ts }) => ts > start);
        const index = before ? await firstChange(reader, before.args.snapshot!, after.map(({ args }) => args.snapshot!), box) : -1;
        console.log(name.padEnd(16), side.padEnd(7), `benchmark ${took.toFixed(1)} in frame ${frames}`.padEnd(30), `committed ${((commit.ts + (commit.dur ?? 0) - start) / 1000).toFixed(1)}`.padEnd(18), index < 0 ? `no picture (${pictures.length})` : `picture ${((after[index]!.ts - start) / 1000).toFixed(1)} (the one before: ${index ? ((after[index - 1]!.ts - start) / 1000).toFixed(1) : "-"})`);
        await page.context().close();
      }
} finally {
  await browser.close();
  await reader.close();
  servers.ours.stop();
  servers.theirs.stop();
}
