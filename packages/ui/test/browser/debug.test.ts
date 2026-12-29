import { expect, test } from "./support.ts";
for (let turn = 0; turn < 1200; turn++)
  test(`debug ${turn}`, async ({ page, visit, calls }) => {
    await page.addInitScript(() => {
      const log: string[] = [];
      Object.assign(window, { log });
      const at = () => Math.round(performance.now());
      for (const kind of ["beforetoggle", "toggle", "transitionrun", "transitionstart", "transitionend", "transitioncancel", "animationstart", "animationend"])
        document.addEventListener(kind, (event) => log.push(`${at()} ${kind} ${(event.target as Element).getAttribute?.("data-slot")} ${(event as TransitionEvent).propertyName ?? (event as ToggleEvent).newState ?? ""}`), true);
      const real = Element.prototype.getAnimations;
      Element.prototype.getAnimations = function (options) {
        const list = real.call(this, options);
        log.push(`${at()} asked ${list.map((one) => `${(one as CSSTransition).transitionProperty}:${one.playState}:${one.pending}:${one.effect?.getComputedTiming().endTime}`)}`);
        list.forEach((one) => one.finished.then(() => log.push(`${at()} finished ${(one as CSSTransition).transitionProperty}`), () => log.push(`${at()} rejected ${(one as CSSTransition).transitionProperty}`)));
        return list;
      };
    });
    await visit("opening/SideChanges");
    await page.locator("[data-slot$=-trigger]", { hasText: "Open" }).click();
    await expect(page.getByTestId("content")).toBeVisible();
    await expect.poll(() => calls("done")).toEqual([[true]]).catch(async () => {
      const text = await page.evaluate(() => {
        const popup = document.querySelector("[data-testid=content]")!.closest("dialog")!;
        return `${(window as unknown as { log: string[] }).log.join("\n")}\nNOW ${performance.now()} open=${popup.matches("[open]")} ${document.getAnimations().map((one) => `${(one as CSSTransition).transitionProperty}:${one.playState}:${one.pending}:${one.currentTime}`)}`;
      });
      throw new Error(`HANG\n${text}`);
    });
    const log = await page.evaluate(() => (window as unknown as { log: string[] }).log.join("\n"));
    if (!log.includes("finished")) console.log(`RECOVERED ${turn}\n${log}`);
  });
