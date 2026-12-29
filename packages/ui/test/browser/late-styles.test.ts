import type { Page } from "@playwright/test";
import { arrive, expect, late, settled, test } from "./support.ts";

test.use({ viewport: { width: 1000, height: 700 } });

const picture = (page: Page): Promise<Record<string, string>> =>
  page.evaluate(() => {
    const seen: Record<string, string> = { page: `${scrollX},${scrollY}` };
    const all = [...document.body.querySelectorAll<HTMLElement>("*")].filter((element) => !element.closest("select[aria-hidden],[data-slot$=store],script,template,svg *"));
    for (const [at, element] of all.entries()) {
      if (element.id.endsWith("-store") || !element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      const { x, y, width, height } = element.getBoundingClientRect();
      const { side, popupSide, index } = element.dataset;
      seen[`${at} ${element.localName} ${element.dataset.slot ?? element.id}`] = [
        ...[x, y, width, height, element.scrollLeft, element.scrollTop].map(Math.round),
        side,
        popupSide,
        index,
        element.style.order,
        element === document.activeElement,
      ].join();
    }
    return seen;
  });

const rest = async (page: Page): Promise<void> => {
  await settled(page);
  await page.waitForTimeout(100);
  await settled(page);
};

for (const path of [
  "tooltip/Opened",
  "hover-card/Opened",
  "popover/Opened",
  "dropdown-menu/Opened",
  "navigation-menu/Open",
  "select/Open",
  "combobox/Open",
  "command/Preset",
  "command/LongPreset",
  "late-styles/SelectOver",
  "late-styles/SelectOverRtl",
  "late-styles/SelectBelow",
  "late-styles/PopoverTop",
  "late-styles/PopoverRight",
  "late-styles/PopoverTurned",
  "late-styles/MenuRight",
  "late-styles/HoverLines",
  "late-styles/ComboboxFar",
  "late-styles/CommandWrapped",
  "late-styles/CarouselFlush",
  "late-styles/DrawerSnapped",
  "late-styles/DrawersNested",
  "late-styles/Sonners",
  "late-styles/Toasts",
])
  test(`${path} looks the same when its styles come after its script`, async ({ page, visit }) => {
    const next = page.getByRole("button", { name: "Next slide" });
    const look = async () => {
      if (path.includes("Carousel")) {
        await next.click();
        await page.waitForTimeout(700);
        await page.mouse.move(0, 0);
      }
      await rest(page);
      return picture(page);
    };
    await visit(path);
    const normal = await look();
    await late(page);
    await visit(path);
    await page.waitForTimeout(100);
    await arrive(page);
    expect(await look()).toEqual(normal);
  });
