import { type BrowserContext, expect, type Page, test } from "@playwright/test";
import { isAccepted } from "./accepted.ts";
import { compare, countOpen, scroll, settle } from "./look.ts";
import { getExamples, isOpening, SITES, type SiteName } from "./pages.ts";

const MOST = 24;
const TRIGGERS =
  '[data-slot$="-trigger"]:not([data-slot$="sub-trigger"]), [popovertarget], [commandfor], [aria-haspopup], [role="combobox"]';
const STARTS_LATE: Record<string, string> = { "progress-demo": '[role="progressbar"][aria-valuenow="66"]' };
const SUB_TRIGGER = '[data-slot$="-sub-trigger"]:visible';

const addressOf = (site: string, example: string) => `${process.env[`LOOK_${site}`]}/look/${example}/`;

const markTriggers = (page: Page, isToast: boolean) =>
  page.evaluate(
    ([selector, most]) =>
      [...document.body.querySelectorAll<HTMLElement>(selector)]
        .filter(
          (element) =>
            element.checkVisibility({ visibilityProperty: true }) &&
            !element.matches(':disabled, [aria-disabled="true"], [data-disabled]') &&
            !element.closest("[popover]:not(:popover-open), dialog:not([open])"),
        )
        .filter((element) => {
          element.scrollIntoView({ block: "center" });
          const { x, y, width, height } = element.getBoundingClientRect();
          const top = document.elementFromPoint(x + width / 2, y + height / 2);
          return top !== null && element.contains(top);
        })
        .slice(0, most)
        .map((element, index) => {
          element.setAttribute("data-look", String(index));
          const slot = element.dataset.slot ?? "";
          const how = slot.startsWith("context-menu") ? "right" : /^(?:hover-card|tooltip)/.test(slot) ? "hover" : "click";
          return { name: `${slot} ${element.textContent?.trim().slice(0, 20)}`, how };
        }),
    [isToast ? `${TRIGGERS}, button` : TRIGGERS, MOST] as const,
  );

async function open(page: Page, selector: string, how: string) {
  const before = await countOpen(page);
  const target = page.locator(selector).first();
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  if (how === "hover") {
    await target.hover();
  } else {
    await target.click({ button: how === "right" ? "right" : "left" });
  }
  await expect
    .poll(() => countOpen(page), { timeout: 1500 })
    .not.toBe(before)
    .catch(() => {});
  await settle(page);
  if (box && (await page.locator("dialog:modal").count()) > 0) {
    await page.mouse.move(box.x + box.width / 2 + 1, box.y + box.height / 2);
    await settle(page);
  }
  return (await countOpen(page)) > before;
}

const stayLocal = (context: BrowserContext) =>
  context.route(
    ({ hostname }) => hostname !== "127.0.0.1",
    (route) => route.abort(),
  );

test.beforeEach(({ context }) => stayLocal(context));

for (const name of Object.keys(SITES) as SiteName[]) {
  for (const example of getExamples(name)) {
    test(`${name} > ${example} looks like the page made with @statosphere/ui`, async ({ browser, contextOptions, page: site }) => {
      test.slow(example === "corners", "it loads its page 44 times on each side");
      const context = await browser.newContext(contextOptions);
      await stayLocal(context);
      const twin = await context.newPage();
      const both = <T>(run: (page: Page) => Promise<T>) => Promise.all([run(site), run(twin)]);
      const isToast = /^(?:sonner|toast)-/.test(example);
      const differences: string[] = [];
      const check = async (state: string) => {
        if (example === "sidebar-rtl") {
          await both((page) =>
            page.evaluate(() => {
              for (const button of document.querySelectorAll('[data-slot="sidebar"] button')) {
                if (button.scrollLeft === -1) {
                  button.scrollLeft = 0;
                }
              }
            }),
          );
        }
        differences.push(...(
            await compare(site, twin, (element, property) => isAccepted(name, element, property))
          ).map((difference) => `${state}: ${difference}`));
      };
      const load = async () => {
        await both(async (page) => {
          await page.goto(addressOf(page === site ? name : `${name}-package`, example));
          await page.mouse.move(0, 0);
          if (STARTS_LATE[example]) {
            await page.locator(STARTS_LATE[example]).waitFor();
          }
          await settle(page);
        });
        const [triggers, others] = await both((page) => markTriggers(page, isToast));
        expect(triggers, `triggers at ${site.viewportSize()?.width} px`).toEqual(others);
        return triggers;
      };

      let opened = 0;
      for (const [width, height] of [
        [1280, 720],
        [360, 420],
      ]) {
        await both((page) => page.setViewportSize({ width, height }));
        const triggers = await load();
        await check(`${width} wide, closed`);
        for (const [index, { how }] of triggers.entries()) {
          await load();
          const state = `${width} wide, trigger ${index}`;
          const [isOpen, isOtherOpen] = await both((page) => open(page, `[data-look="${index}"]`, how));
          expect(isOpen, `${state} opens in both`).toBe(isOtherOpen);
          opened += Number(isOpen);
          await check(state);
          if (isOpen && (await twin.locator(SUB_TRIGGER).count()) > 0) {
            await both((page) => open(page, SUB_TRIGGER, "click"));
            await check(`${state}, submenu`);
          }
        }
        await load();
        await both(async (page) => {
          await page.evaluate(() => document.documentElement.classList.add("dark"));
          await scroll(page);
          await settle(page);
        });
        await check(`${width} wide, dark and scrolled`);
      }
      if (isOpening(example)) {
        expect(opened, "popups that were opened").toBeGreaterThan(0);
      }
      expect(differences).toEqual([]);
      await context.close();
    });
  }

  test(`${name} > the list of a select stands at its trigger`, async ({ page }) => {
    await page.goto(addressOf(name, "corners"));
    for (const index of [0, 1, 2, 3]) {
      const trigger = page.locator('[data-slot="select-trigger"]').nth(index);
      await trigger.click();
      const list = page.locator('[data-slot="select-content"]:popover-open');
      await expect(list).toHaveCount(1);
      await settle(page);
      const anchor = (await trigger.boundingBox())!;
      const box = (await list.boundingBox())!;
      expect(box.width).toBeLessThan(anchor.width * 2);
      expect(box.x).toBeLessThan(anchor.x + anchor.width);
      expect(box.x + box.width).toBeGreaterThan(anchor.x);
      expect(box.y).toBeLessThan(anchor.y + anchor.height + 12);
      expect(box.y + box.height).toBeGreaterThan(anchor.y - 12);
      await page.keyboard.press("Escape");
      await expect(list).toHaveCount(0);
    }
  });
}
