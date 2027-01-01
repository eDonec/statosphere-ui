import type { Page } from "@playwright/test";

export async function clipboard(page: Page): Promise<() => Promise<string>> {
  if (page.context().browser()?.browserType().name() === "chromium") await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  else
    await page.addInitScript(() => {
      let held = "";
      Object.assign(navigator.clipboard, {
        writeText: async (text: string) => void (held = text),
        write: async ([item]: ClipboardItem[]) => void (held = await (await item!.getType("text/plain")).text()),
        readText: async () => held,
      });
    });
  return () => page.evaluate(() => navigator.clipboard.readText()).then((text) => text.replaceAll("\r\n", "\n"));
}
