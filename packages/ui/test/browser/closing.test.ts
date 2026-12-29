import type { Page } from "@playwright/test";
import { expect, test } from "./support.ts";

const popups = [
  ["dialog/Basic", "[data-slot=dialog-portal]", 100],
  ["dialog/Lasting", "[data-slot=dialog-portal]", 500],
  ["alert-dialog/Basic", "[data-slot=alert-dialog-portal]", 100],
  ["sheet/Sides", "[data-slot=sheet-portal]", 200],
  ["drawer/Basic", "[data-slot=drawer-portal]", 400],
  ["tooltip/Basic", "[data-slot=tooltip-content]", 150],
  ["popover/Basic", "[data-slot=popover-content]", 100],
  ["hover-card/Basic", "[data-slot=hover-card-content]", 100],
  ["dropdown-menu/Basic", "[data-slot=dropdown-menu-content]", 100],
  ["context-menu/Basic", "[data-slot=context-menu-content]", 100],
  ["menubar/Basic", "[data-slot=menubar-content]", 100],
  ["select/Below", "[data-slot=select-content]", 100],
  ["combobox/Basic", "[data-slot=combobox-content]", 100],
] as const;

const closed = async (page: Page, popup: string): Promise<{ hides: number; exits: number; shown: boolean }> => {
  if (/select|combobox/.test(popup)) await page.getByRole("combobox").first().click();
  return page
    .locator(popup)
    .first()
    .evaluate(async (element: HTMLElement) => {
      const dialog = element instanceof HTMLDialogElement && !element.popover ? element : undefined;
      if (!element.matches(":popover-open")) dialog ? dialog.showModal() : element.showPopover();
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      for (const animation of element.getAnimations({ subtree: true })) if (animation.timeline === document.timeline) animation.finish();
      dialog ? dialog.close() : element.hidePopover();
      const { display, visibility } = getComputedStyle(element);
      const parts = element.localName === "dialog" ? [...element.querySelectorAll(":scope > *, :scope > * > [data-slot=drawer-popup]")] : [element];
      let hides = 0;
      let exits = 0;
      for (const animation of element.getAnimations({ subtree: true })) {
        const { target } = animation.effect as KeyframeEffect;
        const time = Number(animation.effect!.getComputedTiming().endTime);
        const property = (animation as CSSTransition).transitionProperty;
        if (target === element && ["display", "visibility"].includes(property)) hides = Math.max(hides, time);
        else if (parts.includes(target!) && animation.timeline === document.timeline && property !== "overlay") exits = Math.max(exits, time);
      }
      return { hides, exits, shown: display !== "none" && visibility === "visible" };
    });
};

test.describe("a popup that closes", () => {
  test.describe("with motion", () => {
    test.use({ contextOptions: { reducedMotion: "no-preference" } });

    for (const [at, popup, time] of popups)
      test(`${at} goes when its exit has ended`, async ({ page, visit }) => {
        await visit(at);
        const { hides, exits, shown } = await closed(page, popup);
        const stays = await page.evaluate((modal) => CSS.supports("overlay: auto") || !modal || CSS.supports("-moz-appearance: none"), popup.endsWith("-portal]"));
        expect(shown).toBe(stays);
        if (!stays) return;
        expect(hides).toBe(time);
        expect(exits).toBe(time);
      });

    for (const [at, popup] of popups.filter(([, part]) => part.endsWith("-content]")))
      test(`${at} moves when it opens`, async ({ page, visit }) => {
        await visit(at);
        const names = await page
          .locator(popup)
          .first()
          .evaluate((element: HTMLElement) => {
            if (element.matches("[data-slot=select-content]")) document.querySelector<HTMLElement>("[role=combobox]")!.click();
            else element.showPopover();
            return element.getAnimations().map((animation) => (animation as CSSAnimation).animationName);
          });
        expect(names).toContain("enter");
      });

    test("no browser of today is taken for the WebKit that hangs on moving popups", async ({ page, visit }) => {
      await visit("popover/Basic");
      expect(await page.evaluate(() => CSS.supports("position-try-fallbacks: flip-x") || CSS.supports("overlay: auto"))).toBe(true);
    });
  });

  for (const [at, popup] of popups)
    test(`${at} goes at once with reduced motion`, async ({ page, visit }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await visit(at);
      expect((await closed(page, popup)).shown).toBe(false);
    });
});
