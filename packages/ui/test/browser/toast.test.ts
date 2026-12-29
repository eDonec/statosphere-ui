import type { Locator, Page } from "@playwright/test";
import type { ToastManager, ToastOptions, ToastUpdate } from "../../src/lib/toast.ts";
import { expect, holdIdle, settled, test } from "./support.ts";

type Quiet = Omit<ToastOptions, "onClose" | "onRemove" | "actionProps">;
const all = (page: Page): Locator => page.locator("[data-slot=toast]");
const viewport = (page: Page): Locator => page.locator("[data-slot=toast-viewport]").first();
const button = (page: Page, name: string): Locator => page.getByRole("button", { name, exact: true });
const add = (page: Page, options: Quiet = { title: "Title" }): Promise<string> =>
  page.evaluate((given) => window.toasts.toast!.add({ ...given, onClose: () => window.log.push("close"), onRemove: () => window.log.push("remove") }), options);
const close = (page: Page, id?: string): Promise<void> => page.evaluate((one) => window.toasts.toast!.close(one), id);
const update = (page: Page, id: string, changes: ToastUpdate): Promise<void> =>
  page.evaluate(([one, given]) => window.toasts.toast!.update(one, given), [id, changes] as const);
const log = (page: Page): Promise<string[]> => page.evaluate(() => window.log);
const stay = async (page: Page, ms: number): Promise<void> => {
  await page.clock.runFor(ms);
  await page.evaluate(() => Promise.resolve());
};
const gone = async (page: Page, count = 0): Promise<void> => {
  await page.clock.runFor(50);
  await expect(all(page)).toHaveCount(count);
};
const slowly = (page: Page): Promise<void> =>
  page.evaluate(() => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync("[data-slot=toast][data-ending-style] { transition: opacity 60s linear !important; opacity: 0.5 !important }");
    document.adoptedStyleSheets.push(sheet);
  });
const swipe = (at: Locator, points: readonly (readonly [number, number])[], { release = "pointerup", on = "root", pointerType = "mouse" } = {}): Promise<void> =>
  at.evaluate(
    (root, { points, release, on, pointerType }) => {
      root.setPointerCapture = () => {};
      let last = points[0]!;
      const fire = (to: EventTarget, type: string, [clientX, clientY]: readonly [number, number]): void => {
        to.dispatchEvent(
          new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 1, pointerType, button: 0, clientX, clientY, movementX: clientX - last[0], movementY: clientY - last[1] }),
        );
        last = [clientX, clientY];
      };
      fire(root, "pointerdown", points[0]!);
      for (const point of points.slice(1)) fire(root, "pointermove", point);
      if (release) fire(on === "root" ? root : document, release, points.at(-1)!);
    },
    { points, release, on, pointerType },
  );
const drag = (x: number, y: number): [number, number][] => [
  [300, 100],
  [300 + Math.sign(x), 100 + Math.sign(y)],
  [300 + x + Math.sign(x), 100 + y + Math.sign(y)],
];
const styleOf = (at: Locator, name: string): Promise<string> => at.evaluate((element, key) => (element as HTMLElement).style.getPropertyValue(key), name);

test.describe("Toast", () => {
  test("shows what was said before its script came", async ({ page }) => {
    const scripts: string[] = [];
    page.on("request", (request) => request.resourceType() === "script" && scripts.push(request.url()));
    const idle = await holdIdle(page);
    await page.goto("/toast/Late/");
    await page.waitForFunction(() => window.toasts);
    await add(page, { id: "gone", title: "Closed again" });
    await add(page, { id: "one", title: "First" });
    await add(page, { id: "two", title: "Second", type: "loading" });
    await update(page, "two", { title: "Second, done", type: "success" });
    await close(page, "gone");
    await expect(all(page)).toHaveCount(0);
    expect(scripts.filter((url) => /toaster/.test(url))).toEqual([]);
    const start = scripts.length;
    await idle();
    await expect(page.locator("[data-slot=toast-title]")).toHaveText(["Second, done", "First"]);
    await expect(all(page).first().locator("[data-slot=toast-icon] svg")).toHaveCount(1);
    expect(scripts.slice(start).some((url) => /toaster/.test(url))).toBe(true);
    expect(await log(page)).toEqual(["close", "remove"]);
    await add(page, { title: "Third" });
    await expect(all(page)).toHaveCount(3);
  });

  test.describe("manager", () => {
    test("adds a toast with its title, description and type, and returns its id", async ({ page, visit }) => {
      await visit("toast/Untimed");
      const id = await add(page, { title: "Saved", description: "All of it", type: "success" });
      expect(id).toBeTruthy();
      await expect(all(page)).toHaveCount(1);
      await expect(all(page)).toHaveAttribute("data-toast", id);
      await expect(all(page)).toHaveAttribute("data-type", "success");
      await expect(page.locator("[data-slot=toast-title]")).toHaveText("Saved");
      await expect(page.locator("[data-slot=toast-title]")).toHaveAttribute("data-type", "success");
      await expect(page.locator("[data-slot=toast-description]")).toHaveText("All of it");
      await expect(page.locator("[data-slot=toast-icon] svg")).toHaveCount(1);
    });

    test("a second add with the same id changes the first", async ({ page, visit }) => {
      await visit("toast/Composed");
      await add(page, { id: "one", title: "First" });
      await expect(all(page)).toHaveAttribute("data-key", "0");
      expect(await add(page, { id: "one", title: "Second" })).toBe("one");
      await expect(all(page)).toHaveCount(1);
      await expect(page.locator("[data-slot=toast-title]")).toHaveText("Second");
      await expect(all(page)).toHaveAttribute("data-key", "1");
      await page.evaluate(() => window.toasts.toast!.add({ id: "one", title: "Third", transitionStatus: "ending" } as never));
      await expect(page.locator("[data-slot=toast-title]")).toHaveText("Third");
      await expect(all(page)).not.toHaveAttribute("data-ending-style");
    });

    test("an update changes the toast and counts", async ({ page, visit }) => {
      await visit("toast/Composed");
      const id = await add(page, { title: "Before", description: "Stays" });
      await update(page, id, { title: "After" });
      await expect(page.locator("[data-slot=toast-title]")).toHaveText("After");
      await expect(page.locator("[data-slot=toast-description]")).toHaveText("Stays");
      await expect(all(page)).toHaveAttribute("data-key", "1");
    });

    test("closes one toast, or all, and tells each once", async ({ page, visit }) => {
      await visit("toast/Untimed");
      const first = await add(page);
      await add(page);
      await close(page, first);
      await expect(all(page)).toHaveCount(1);
      expect(await log(page)).toEqual(["close", "remove"]);
      await add(page);
      await close(page);
      await expect(all(page)).toHaveCount(0);
      expect((await log(page)).sort()).toEqual(["close", "close", "close", "remove", "remove", "remove"]);
    });

    test("does not tell again of a toast that is already closing", async ({ page, visit }) => {
      await visit("toast/Untimed");
      await slowly(page);
      await add(page);
      await close(page);
      await close(page);
      expect(await log(page)).toEqual(["close"]);
      await expect(all(page)).toHaveAttribute("data-ending-style", "");
    });

    test("a toast that is closing is replaced by a new one with its id", async ({ page, visit }) => {
      await visit("toast/Composed");
      await slowly(page);
      await add(page, { id: "one", title: "Old" });
      await close(page, "one");
      await expect(all(page)).toHaveAttribute("data-ending-style", "");
      await add(page, { id: "one", title: "New" });
      await expect(all(page)).toHaveCount(1);
      await expect(all(page)).not.toHaveAttribute("data-ending-style");
      await expect(all(page)).toHaveAttribute("data-key", "0");
      await expect(page.locator("[data-slot=toast-title]")).toHaveText("New");
      expect(await log(page)).toEqual(["close"]);
      await close(page, "one");
      await page.evaluate(() => document.getAnimations().forEach((animation) => animation.finish()));
      await expect(all(page)).toHaveCount(0);
      expect(await log(page)).toEqual(["close", "close", "remove"]);
    });

    test("two managers do not see each other's toasts", async ({ page, visit }) => {
      await visit("toast/Two");
      await add(page, { title: "First" });
      await page.evaluate(() => window.toasts.second!.add({ title: "Other" }));
      await expect(page.getByTestId("second").locator("[data-slot=toast]")).toHaveText("Other");
      await expect(viewport(page).locator("[data-slot=toast]")).toHaveText("First");
      await page.evaluate(() => window.toasts.second!.close());
      await expect(all(page)).toHaveText(["First"]);
    });
  });

  test.describe("time", () => {
    test.beforeEach(async ({ page }) => page.clock.install());

    test("goes after five seconds", async ({ page, visit }) => {
      await visit("toast/Basic");
      await page.clock.pauseAt(Date.now() + 60_000);
      await add(page);
      await stay(page, 4900);
      await expect(all(page)).toHaveCount(1);
      await stay(page, 200);
      await gone(page);
      expect(await log(page)).toEqual(["close", "remove"]);
    });

    test("takes the time of the toast, then that of the provider", async ({ page, visit }) => {
      await visit("toast/Short");
      await page.clock.pauseAt(Date.now() + 60_000);
      await add(page);
      await add(page, { title: "Long", timeout: 3000 });
      await stay(page, 900);
      await expect(all(page)).toHaveCount(2);
      await stay(page, 200);
      await gone(page, 1);
      await stay(page, 1700);
      await expect(all(page)).toHaveText("Long");
      await stay(page, 300);
      await gone(page);
    });

    test("an update with the same time starts it again, and so does one after zero", async ({ page, visit }) => {
      await visit("toast/Basic");
      await page.clock.pauseAt(Date.now() + 60_000);
      for (const first of [1000, 0]) {
        const id = await add(page, { title: "T", timeout: first });
        if (first === 0) {
          await stay(page, 6000);
          await expect(all(page)).toHaveCount(1);
          await update(page, id, { timeout: 1000 });
        }
        await stay(page, 700);
        await update(page, id, { timeout: 1000 });
        await stay(page, 700);
        await expect(all(page)).toHaveCount(1);
        await stay(page, 400);
        await gone(page);
      }
    });

    test("an update from zero to a time closes it", async ({ page, visit }) => {
      await visit("toast/Basic");
      await page.clock.pauseAt(Date.now() + 60_000);
      const id = await add(page, { title: "T", timeout: 0 });
      await stay(page, 10_000);
      await expect(all(page)).toHaveCount(1);
      await update(page, id, { timeout: 1000 });
      await stay(page, 1100);
      await gone(page);
    });

    test("a loading toast stays until its type changes", async ({ page, visit }) => {
      await visit("toast/Basic");
      await page.clock.pauseAt(Date.now() + 60_000);
      const id = await add(page, { title: "T", type: "loading" });
      await stay(page, 10_000);
      await expect(all(page)).toHaveCount(1);
      await update(page, id, { type: "success" });
      await stay(page, 4900);
      await expect(all(page)).toHaveCount(1);
      await stay(page, 200);
      await gone(page);
    });

    test("two updates in a row keep the timer", async ({ page, visit }) => {
      await visit("toast/Basic");
      await page.clock.pauseAt(Date.now() + 60_000);
      const id = await add(page, { title: "T", type: "loading" });
      await page.evaluate((one) => {
        window.toasts.toast!.update(one, { type: "success" });
        window.toasts.toast!.update(one, { title: "Done" });
      }, id);
      await stay(page, 5100);
      await gone(page);
    });

    test("waits under the pointer and goes on after it", async ({ page, visit }) => {
      await visit("toast/Basic");
      await page.clock.pauseAt(Date.now() + 60_000);
      await add(page);
      await stay(page, 1000);
      await viewport(page).dispatchEvent("mouseenter");
      await stay(page, 10_000);
      await expect(all(page)).toHaveCount(1);
      await viewport(page).dispatchEvent("mouseleave");
      await stay(page, 3900);
      await expect(all(page)).toHaveCount(1);
      await stay(page, 200);
      await gone(page);
    });

    test("waits while the viewport has the focus", async ({ page, visit }) => {
      await visit("toast/Basic");
      await page.clock.pauseAt(Date.now() + 60_000);
      await button(page, "Before").focus();
      await add(page);
      await page.keyboard.press("F6");
      await expect(viewport(page)).toBeFocused();
      await stay(page, 10_000);
      await expect(all(page)).toHaveCount(1);
      await button(page, "Before").focus();
      await stay(page, 5100);
      await gone(page);
    });

    test("waits while the window is away, whatever the pointer and the focus do", async ({ page, visit }) => {
      await visit("toast/Basic");
      await page.clock.pauseAt(Date.now() + 60_000);
      const leave = (): Promise<boolean> => page.evaluate(() => window.dispatchEvent(new FocusEvent("blur")));
      const back = (): Promise<boolean> => page.evaluate(() => window.dispatchEvent(new FocusEvent("focus")));
      await add(page);
      await viewport(page).dispatchEvent("mouseenter");
      await leave();
      await viewport(page).dispatchEvent("mouseleave");
      await stay(page, 10_000);
      await expect(all(page)).toHaveCount(1);
      await back();
      await stay(page, 5100);
      await gone(page);

      await button(page, "Before").focus();
      await add(page);
      await page.keyboard.press("F6");
      await stay(page, 1000);
      await leave();
      await viewport(page).evaluate((element) => element.dispatchEvent(new FocusEvent("focusout", { bubbles: true })));
      await stay(page, 10_000);
      await expect(all(page)).toHaveCount(1);
    });

    test("a pause holds for toasts that come after the last timed one has gone", async ({ page, visit }) => {
      await visit("toast/Basic");
      await page.clock.pauseAt(Date.now() + 60_000);
      const cases: ((id: string) => Promise<void>)[] = [
        (id) => close(page, id),
        () => close(page),
        (id) => update(page, id, { timeout: 0 }),
      ];
      for (const end of cases) {
        await add(page, { id: "rest", title: "Rest", timeout: 0 });
        const id = await add(page);
        await viewport(page).dispatchEvent("mouseenter");
        await end(id);
        await gone(page, end === cases[0] ? 1 : end === cases[1] ? 0 : 2);
        await viewport(page).dispatchEvent("mouseenter");
        await add(page, { id: "new", title: "New" });
        await stay(page, 8000);
        await expect(page.locator("[data-toast=new]")).toHaveCount(1);
        await viewport(page).dispatchEvent("mouseleave");
        await stay(page, 5100);
        await expect(page.locator("[data-toast=new]")).toHaveCount(0);
        await close(page);
        await gone(page);
      }
    });
  });

  test.describe("promise", () => {
    test.beforeEach(async ({ page }) => page.clock.install());
    const start = (page: Page, given: "text" | "function" | "options" = "text"): Promise<void> =>
      page.evaluate((how) => {
        const held = window as unknown as { settle: { done(value: string): void; fail(reason: Error): void } };
        const work = new Promise<string>((done, fail) => (held.settle = { done, fail }));
        const told = {
          text: { loading: "Loading", success: "Done", error: "Failed" },
          function: { loading: "Loading", success: (value: string) => `Got ${value}`, error: (reason: Error) => `Lost ${reason.message}` },
          options: {
            loading: { title: "Wait", description: "Loading", timeout: 100 },
            success: { title: "Yes", description: "Done" },
            error: { title: "No", description: "Failed", timeout: 1000 },
          },
        } as const;
        window.toasts.toast!.promise(work, told[how]).then(
          (value) => window.log.push(value),
          (reason) => window.log.push(reason.message),
        );
      }, given);
    const end = (page: Page, how: "done" | "fail"): Promise<void> =>
      page.evaluate((which) => {
        const { settle } = window as unknown as { settle: { done(value: string): void; fail(reason: Error): void } };
        if (which === "done") settle.done("data");
        else settle.fail(new Error("reason"));
      }, how);
    const description = (page: Page): Locator => page.locator("[data-slot=toast-description]");

    test("loads, then tells of the success, for five seconds", async ({ page, visit }) => {
      await visit("toast/Basic");
      await page.clock.pauseAt(Date.now() + 60_000);
      await start(page);
      await expect(description(page)).toHaveText("Loading");
      await expect(all(page)).toHaveAttribute("data-type", "loading");
      await expect(page.locator("[data-slot=toast-icon] .animate-spin")).toBeVisible();
      await stay(page, 10_000);
      await end(page, "done");
      await expect(description(page)).toHaveText("Done");
      await expect(all(page)).toHaveAttribute("data-type", "success");
      await expect(page.locator("[data-slot=toast-icon] .animate-spin")).toHaveCount(0);
      expect(await log(page)).toEqual(["data"]);
      await stay(page, 4900);
      await expect(all(page)).toHaveCount(1);
      await stay(page, 200);
      await gone(page);
    });

    test("loads, then tells of the error, for five seconds", async ({ page, visit }) => {
      await visit("toast/Basic");
      await page.clock.pauseAt(Date.now() + 60_000);
      await start(page);
      await end(page, "fail");
      await expect(description(page)).toHaveText("Failed");
      await expect(all(page)).toHaveAttribute("data-type", "error");
      expect(await log(page)).toEqual(["reason"]);
      await stay(page, 4900);
      await expect(all(page)).toHaveCount(1);
      await stay(page, 200);
      await gone(page);
    });

    test("gives the value and the reason to a function", async ({ page, visit }) => {
      await visit("toast/Untimed");
      await start(page, "function");
      await end(page, "done");
      await expect(description(page)).toHaveText("Got data");
      await start(page, "function");
      await end(page, "fail");
      await expect(description(page).first()).toHaveText("Lost reason");
    });

    test("takes options, and the time of loading is not that of the success", async ({ page, visit }) => {
      await visit("toast/Basic");
      await page.clock.pauseAt(Date.now() + 60_000);
      await start(page, "options");
      await expect(page.locator("[data-slot=toast-title]")).toHaveText("Wait");
      await stay(page, 1000);
      await expect(all(page)).toHaveCount(1);
      await end(page, "done");
      await expect(page.locator("[data-slot=toast-title]")).toHaveText("Yes");
      await stay(page, 4900);
      await expect(all(page)).toHaveCount(1);
      await stay(page, 200);
      await gone(page);
      await start(page, "options");
      await end(page, "fail");
      await expect(page.locator("[data-slot=toast-title]")).toHaveText("No");
      await stay(page, 1100);
      await gone(page);
    });

    test("does not open a closed one again", async ({ page, visit }) => {
      await visit("toast/Basic");
      await start(page);
      await expect(all(page)).toHaveCount(1);
      await close(page);
      await expect(all(page)).toHaveCount(0);
      await end(page, "done");
      await expect.poll(() => log(page)).toEqual(["data"]);
      await expect(all(page)).toHaveCount(0);
    });
  });

  test.describe("limit", () => {
    test("the oldest over the limit are limited, and come back when there is room", async ({ page, visit }) => {
      await visit("toast/Limited");
      for (const id of ["a", "b", "c"]) await add(page, { id, title: id });
      const oldest = page.locator("[data-toast=a]");
      await expect(oldest).toHaveAttribute("data-limited", "");
      await expect(oldest).toHaveJSProperty("inert", true);
      await expect(page.locator("[data-toast=b]")).not.toHaveAttribute("data-limited");
      await add(page, { id: "a", title: "changed" });
      await expect(oldest).toContainText("changed");
      await expect(oldest).toHaveAttribute("data-limited", "");
      await close(page, "c");
      await expect(oldest).not.toHaveAttribute("data-limited");
      await expect(oldest).toHaveJSProperty("inert", false);
    });

    test("follows a limit that changes", async ({ page, visit }) => {
      await visit("toast/LimitFollows");
      for (const id of ["a", "b", "c"]) await add(page, { id, title: id });
      await expect(page.locator("[data-slot=toast][data-limited]")).toHaveCount(2);
      await button(page, "More").click();
      await expect(page.locator("[data-slot=toast][data-limited]")).toHaveCount(1);
    });
  });

  test.describe("parts", () => {
    test("take attributes, a style and classes", async ({ page, visit }) => {
      await visit("toast/Composed");
      await add(page, { title: "T", description: "D" });
      for (const part of ["-viewport", "", "-content", "-title", "-description", "-action", "-close"]) {
        const at = page.locator(`[data-slot=toast${part}]`);
        await expect(at).toHaveAttribute("title", "Mine");
        await expect(at).toHaveCSS("letter-spacing", "1px");
        await expect(at).toHaveClass(new RegExp(`custom-${part.slice(1) || "toast"}`));
      }
    });

    test("the title names the toast and the description describes it", async ({ page, visit }) => {
      await visit("toast/Untimed");
      await add(page, { title: "Name", description: "More" });
      await expect(page.getByRole("dialog", { name: "Name" })).toHaveAccessibleDescription("More");
      await expect(all(page)).toHaveAttribute("aria-labelledby", (await page.locator("[data-slot=toast-title]").getAttribute("id"))!);
      await expect(page.locator("[data-slot=toast-title]")).toHaveJSProperty("tagName", "H2");
      await expect(page.locator("[data-slot=toast-description]")).toHaveJSProperty("tagName", "P");
    });

    test("one without text is not there", async ({ page, visit }) => {
      await visit("toast/Untimed");
      await add(page, {});
      await expect(all(page)).toHaveCount(1);
      for (const part of ["title", "description", "action", "icon"]) await expect(page.locator(`[data-slot=toast-${part}]`)).toHaveCount(0);
      await expect(all(page)).not.toHaveAttribute("aria-labelledby");
      await expect(all(page)).not.toHaveAttribute("aria-describedby");
    });

    test("the action does its work and leaves the toast", async ({ page, visit }) => {
      await visit("toast/Untimed");
      await page.evaluate(() => window.toasts.toast!.add({ title: "T", actionProps: { children: "Undo", onClick: () => window.log.push("undo") } }));
      await button(page, "Undo").click();
      expect(await log(page)).toEqual(["undo"]);
      await expect(all(page)).toHaveCount(1);
    });

    test("the close button closes, and is hidden from a screen reader while the stack is closed", async ({ page, visit }) => {
      await visit("toast/Untimed");
      await add(page);
      const x = page.locator("[data-slot=toast-close]");
      await expect(x).toHaveAttribute("aria-hidden", "true");
      await all(page).hover();
      await expect(x).toHaveAttribute("aria-hidden", "false");
      await x.click();
      await expect(all(page)).toHaveCount(0);
    });

    test("escape closes the toast that has the focus", async ({ page, visit }) => {
      await visit("toast/Untimed");
      await add(page);
      await page.keyboard.press("Escape");
      await expect(all(page)).toHaveCount(1);
      await all(page).focus();
      await page.keyboard.press("Escape");
      await expect(all(page)).toHaveCount(0);
    });

    test("one of high priority is an alert until the focus is in the viewport", async ({ page, visit }) => {
      await visit("toast/Untimed");
      await add(page, { title: "Now", description: "Read this", priority: "high" });
      await expect(all(page)).toHaveAttribute("role", "alertdialog");
      await expect(all(page)).toHaveAttribute("aria-hidden", "true");
      await expect(page.getByRole("alert")).toHaveText("NowRead this");
      await expect(page.getByRole("alert")).toHaveAttribute("aria-atomic", "true");
      await page.keyboard.press("F6");
      await expect(all(page)).not.toHaveAttribute("aria-hidden");
      await expect(page.getByRole("alert")).toHaveCount(0);
    });

    test("the height follows the content", async ({ page, visit }) => {
      await visit("toast/Untimed");
      const id = await add(page, { title: "T" });
      const height = async (): Promise<number> => Number.parseFloat(await styleOf(all(page), "--toast-height"));
      const before = await height();
      expect(before).toBeGreaterThan(20);
      await update(page, id, { description: "Line ".repeat(60) });
      await expect.poll(height).toBeGreaterThan(before + 20);
      const long = await height();
      await page.locator("[data-slot=toast-description]").evaluate((element) => (element.textContent = "Short"));
      await expect.poll(height).toBeLessThan(long);
    });
  });

  test.describe("stack", () => {
    test("numbers the toasts from the newest and adds up their heights", async ({ page, visit }) => {
      await visit("toast/Untimed");
      for (const id of ["a", "b", "c"]) await add(page, { id, title: id });
      const height = Number.parseFloat(await styleOf(page.locator("[data-toast=c]"), "--toast-height"));
      for (const [at, id] of ["c", "b", "a"].entries()) {
        const root = page.locator(`[data-toast=${id}]`);
        expect(await styleOf(root, "--toast-index")).toBe(`${at}`);
        expect(Number.parseFloat(await styleOf(root, "--toast-offset-y"))).toBe(at * height);
      }
      expect(Number.parseFloat(await styleOf(viewport(page), "--toast-frontmost-height"))).toBe(height);
      await update(page, "a", { title: "again" });
      expect(await styleOf(page.locator("[data-toast=a]"), "--toast-index")).toBe("2");
    });

    test("shows the front one, and all of them under the pointer", async ({ page, visit }) => {
      await visit("toast/Untimed");
      await add(page, { id: "a", title: "a" });
      await add(page, { id: "b", title: "b" });
      const content = page.locator("[data-toast=a] [data-slot=toast-content]");
      await expect(content).toHaveAttribute("data-behind", "");
      await expect(content).toHaveCSS("opacity", "0");
      await expect(page.locator("[data-toast=b] [data-slot=toast-content]")).not.toHaveAttribute("data-behind");
      await settled(page);
      const closed = (await page.locator("[data-toast=a]").boundingBox())!;
      const front = (await page.locator("[data-toast=b]").boundingBox())!;
      expect(front.y - closed.y).toBeGreaterThan(5);
      expect(closed.width).toBeLessThan(front.width);
      await page.locator("[data-toast=b]").hover();
      await expect(viewport(page)).toHaveAttribute("data-expanded", "");
      await expect(content).toHaveAttribute("data-expanded", "");
      await expect(content).toHaveCSS("opacity", "1");
      await settled(page);
      const open = (await page.locator("[data-toast=a]").boundingBox())!;
      expect(open.y + open.height + 11).toBeLessThan(front.y + 1);
      expect(open.width).toBeCloseTo(front.width, 0);
      await page.mouse.move(5, 5);
      await expect(viewport(page)).not.toHaveAttribute("data-expanded");
    });

    test("a click that leaves no focus ring does not hold it open, one that has the ring does", async ({ page, visit }) => {
      await visit("toast/Untimed");
      await add(page);
      await all(page).hover();
      await page.mouse.move(5, 5);
      await expect(viewport(page)).not.toHaveAttribute("data-expanded");
      await page.keyboard.press("F6");
      await all(page).focus();
      await all(page).hover();
      await page.mouse.move(5, 5);
      await expect(viewport(page)).toHaveAttribute("data-expanded", "");
    });

    test("holds open when the pointer leaves while one is closing, and closes after it", async ({ page, visit }) => {
      await visit("toast/Untimed");
      await slowly(page);
      await add(page, { id: "a", title: "a" });
      await add(page, { id: "b", title: "b" });
      await viewport(page).dispatchEvent("mouseenter");
      await close(page, "b");
      await viewport(page).dispatchEvent("mouseleave");
      await page.evaluate(() => window.dispatchEvent(new FocusEvent("blur")));
      await expect(viewport(page)).toHaveAttribute("data-expanded", "");
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
      await page.evaluate(() => document.getAnimations().forEach((animation) => animation.finish()));
      await expect(all(page)).toHaveCount(1);
      await expect(viewport(page)).not.toHaveAttribute("data-expanded");
    });
  });

  test.describe("focus", () => {
    const tab = (browserName: string, back = false): string => `${browserName === "webkit" ? "Alt+" : ""}${back ? "Shift+" : ""}Tab`;

    test("F6 goes to the viewport, tab to the first toast, shift and tab back", async ({ page, visit, browserName }) => {
      await visit("toast/Untimed");
      await add(page);
      await button(page, "Before").focus();
      await page.keyboard.press("F6");
      await expect(viewport(page)).toBeFocused();
      await page.keyboard.press(tab(browserName));
      await expect(all(page)).toBeFocused();
      await page.keyboard.press(tab(browserName, true));
      await expect(button(page, "Before")).toBeFocused();
    });

    test("tab after the last toast goes back to where the focus was", async ({ page, visit, browserName }) => {
      await visit("toast/Untimed");
      for (const id of ["a", "b"])
        await page.evaluate((one) => window.toasts.toast!.add({ id: one, title: one, actionProps: { children: "Act" } }), id);
      await button(page, "Before").focus();
      await page.keyboard.press("F6");
      for (const at of ["b", "a"]) {
        await page.keyboard.press(tab(browserName));
        await expect(page.locator(`[data-toast=${at}]`)).toBeFocused();
        for (const part of ["action", "close"]) {
          await page.keyboard.press(tab(browserName));
          await expect(page.locator(`[data-toast=${at}] [data-slot=toast-${part}]`)).toBeFocused();
        }
      }
      await page.keyboard.press(tab(browserName));
      await expect(button(page, "Before")).toBeFocused();
    });

    test("passes over a toast that is closing, and gives the focus back when none can take it", async ({ page, visit, browserName }) => {
      await visit("toast/Untimed");
      await slowly(page);
      await add(page, { id: "a", title: "a" });
      await add(page, { id: "b", title: "b" });
      await close(page, "b");
      await button(page, "Before").focus();
      await page.keyboard.press("F6");
      await page.keyboard.press(tab(browserName));
      await expect(page.locator("[data-toast=a]")).toBeFocused();
      await close(page, "a");
      await expect(button(page, "Before")).toBeFocused();
      await page.keyboard.press("F6");
      await page.keyboard.press(tab(browserName));
      await expect(button(page, "Before")).toBeFocused();
    });

    test("closing the focused toast moves the focus to the next one", async ({ page, visit, browserName }) => {
      await visit("toast/Untimed");
      await add(page, { id: "a", title: "a" });
      await add(page, { id: "b", title: "b" });
      await button(page, "Before").focus();
      await page.keyboard.press("F6");
      await page.keyboard.press(tab(browserName));
      await page.keyboard.press("Escape");
      await expect(page.locator("[data-toast=a]")).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(button(page, "Before")).toBeFocused();
    });
  });

  test.describe("swipe", () => {
    const rows: [string, [number, number], [number, number][]][] = [
      ["Up", [0, -45], [[0, -30], [45, 0], [-45, 0], [0, 45]]],
      ["Down", [0, 45], [[0, 30], [45, 0], [0, -45]]],
      ["Left", [-45, 0], [[-30, 0], [45, 0], [0, 45]]],
      ["Right", [45, 0], [[30, 0], [-45, 0], [0, -45]]],
    ];
    for (const [name, far, others] of rows)
      test(`${name.toLowerCase()} closes past forty pixels, and nothing else does`, async ({ page, visit }) => {
        await visit(`toast/${name}`);
        await add(page);
        for (const [x, y] of others) {
          await swipe(all(page), drag(x, y));
          await settled(page);
          await expect(all(page)).toHaveCount(1);
          await expect(all(page)).not.toHaveAttribute("data-ending-style");
          expect(await styleOf(all(page), "--toast-swipe-movement-x")).toBe("0px");
        }
        await swipe(all(page), drag(...far));
        await expect(all(page)).toHaveCount(0);
      });

    const pairs: [string, [number, number][]][] = [
      ["UpRight", [[0, -45], [45, 0]]],
      ["LeftRight", [[45, 0], [-45, 0]]],
      ["UpDown", [[0, -45], [0, 45]]],
    ];
    for (const [name, both] of pairs)
      test(`takes several directions: ${name}`, async ({ page, visit }) => {
        await visit(`toast/${name}`);
        for (const [x, y] of both) {
          await add(page);
          await expect(all(page)).toHaveCount(1);
          await swipe(all(page), drag(x, y));
          await expect(all(page)).toHaveCount(0);
        }
      });

    test("turning back cancels it", async ({ page, visit }) => {
      await visit("toast/Up");
      await add(page);
      await swipe(all(page), [[100, 200], [100, 199], [100, 150], [100, 165], [100, 158]]);
      await settled(page);
      await expect(all(page)).toHaveCount(1);
      await expect(all(page)).not.toHaveAttribute("data-swiping");
    });

    test("says that it is swiped, and which way", async ({ page, visit }) => {
      await visit("toast/Up");
      await add(page);
      await swipe(all(page), [[100, 100]], { release: "" });
      await expect(all(page)).toHaveAttribute("data-swiping", "");
      await visit("toast/Up");
      await add(page);
      await swipe(all(page), [[100, 100], [100, 99], [100, 79]], { release: "" });
      await expect(all(page)).toHaveAttribute("data-swipe-direction", "up");
      expect(await styleOf(all(page), "--toast-swipe-movement-y")).toBe("-20px");
      expect(await styleOf(all(page), "transition")).toContain("none");
    });

    test("resists the other way", async ({ page, visit }) => {
      await visit("toast/Up");
      await add(page);
      await swipe(all(page), [[100, 100], [100, 101], [100, 126]], { release: "" });
      expect(await styleOf(all(page), "--toast-swipe-movement-y")).toBe("5px");
    });

    for (const release of ["pointerup", "pointercancel"])
      test(`a far one the other way leaves nothing behind after ${release} on the page`, async ({ page, visit }) => {
        await visit("toast/Untimed");
        await add(page);
        await swipe(all(page), [[300, 100], [299, 100], [-5000, 100]], { release, on: "document" });
        await expect(all(page)).not.toHaveAttribute("data-swiping");
        await expect(all(page)).not.toHaveAttribute("data-swipe-direction");
        for (const axis of ["x", "y"]) expect(await styleOf(all(page), `--toast-swipe-movement-${axis}`)).toBe("0px");
        expect(await styleOf(all(page), "transition")).toBe("");
        expect(await styleOf(all(page), "transform")).toBe("");
        await settled(page);
        await swipe(all(page), drag(50, 0));
        await expect(all(page)).toHaveCount(0);
      });

    test("stops the page from scrolling only while it lasts", async ({ page, visit }) => {
      await visit("toast/Up");
      await add(page);
      const stopped = (): Promise<boolean> =>
        all(page).evaluate((element) => {
          const event = new Event("touchmove", { bubbles: true, cancelable: true });
          element.dispatchEvent(event);
          return event.defaultPrevented;
        });
      expect(await stopped()).toBe(false);
      await swipe(all(page), [[100, 100]], { release: "", pointerType: "touch" });
      expect(await stopped()).toBe(true);
      await page.evaluate(() => document.dispatchEvent(new PointerEvent("pointercancel", { pointerId: 1, pointerType: "touch" })));
      expect(await stopped()).toBe(false);
    });

    test("does not start on a control or where it is ignored, nor without a direction", async ({ page, visit }) => {
      await visit("toast/Up");
      await add(page);
      for (const name of ["[data-swipe-ignore]", "[data-base-ui-swipe-ignore]", "button", "input"]) {
        await page.locator(`[data-slot=toast] ${name}`).first().dispatchEvent("pointerdown", { button: 0, pointerId: 1, bubbles: true });
        await expect(all(page)).not.toHaveAttribute("data-swiping");
      }
      await visit("toast/Still");
      await add(page);
      await swipe(all(page), drag(0, -45));
      await swipe(all(page), drag(45, 0));
      await settled(page);
      await expect(all(page)).toHaveCount(1);
    });

    const touch = (at: Locator, release: string): Promise<void> => swipe(at, [[100, 100], [100, 101], [100, 121]], { release, pointerType: "touch" });
    const lift = (page: Page, type: string): Promise<boolean> => page.evaluate((name) => document.dispatchEvent(new PointerEvent(name, { pointerId: 1, pointerType: "touch" })), type);

    test("by touch keeps the stack open until it ends", async ({ page, visit }) => {
      await visit("toast/Untimed");
      await add(page);
      for (const end of ["pointerup", "pointercancel"]) {
        await touch(all(page), "");
        await expect(viewport(page)).toHaveAttribute("data-expanded", "");
        await viewport(page).dispatchEvent("mouseleave");
        await expect(viewport(page)).toHaveAttribute("data-expanded", "");
        await lift(page, end);
        await expect(all(page)).not.toHaveAttribute("data-swiping");
        await expect(viewport(page)).not.toHaveAttribute("data-expanded");
      }
    });

    test("by touch that is cancelled leaves the stack open while nothing left it", async ({ page, visit }) => {
      await visit("toast/Untimed");
      await add(page);
      await touch(all(page), "pointercancel");
      await expect(all(page)).not.toHaveAttribute("data-swiping");
      await expect(viewport(page)).toHaveAttribute("data-expanded", "");
    });

    test("goes to the end of the line in a page from right to left", async ({ page, visit }) => {
      await visit("toast/Rtl");
      await add(page);
      await settled(page);
      expect((await all(page).boundingBox())!.x).toBeLessThan(40);
      await swipe(all(page), drag(45, 0));
      await expect(all(page)).not.toHaveAttribute("data-ending-style");
      await swipe(all(page), drag(-45, 0));
      await expect(all(page)).toHaveCount(0);
    });
  });

  test.describe("with a dialog", () => {
    test("does nothing at a dialog while it is empty, and stands above it at the first toast", async ({ page, visit }) => {
      await visit("toast/InDialog");
      await expect(viewport(page)).toHaveAttribute("popover");
      const place = await viewport(page).evaluateHandle((element) => {
        const seen = { changes: 0, home: element.parentNode, element };
        const count = (): void => void (seen.changes += 1);
        element.addEventListener("beforetoggle", count);
        new MutationObserver(count).observe(element.parentNode!, { childList: true });
        return seen;
      });
      for (let turn = 0; turn < 3; turn += 1) {
        await button(page, "Open").click();
        await expect(page.locator("dialog")).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(page.locator("dialog")).toBeHidden();
      }
      expect(await place.evaluate(({ changes }) => changes)).toBe(0);
      await button(page, "Open").click();
      await add(page, { id: "first", title: "First" });
      await expect(page.locator("dialog [data-toast=first]")).toBeVisible();
      await page.locator("[data-toast=first] [data-slot=toast-close]").click();
      await expect(all(page)).toHaveCount(0);
      await page.keyboard.press("Escape");
      await expect(page.locator("dialog")).toBeHidden();
      expect(await place.evaluate(({ home, element }) => element.parentNode === home && element.matches(":popover-open"))).toBe(true);
    });

    for (const reducedMotion of ["reduce", "no-preference"] as const)
      test(`stays in view from the moment it closes, with motion set to ${reducedMotion}`, async ({ page, visit }) => {
        await page.emulateMedia({ reducedMotion });
        await visit("toast/InDialog");
        const home = await viewport(page).evaluateHandle((element) => element.parentNode);
        await button(page, "Open").click();
        await add(page, { id: "first", title: "First" });
        await expect(page.locator("dialog [data-toast=first]")).toBeVisible();
        await page.locator("[data-toast=first] [data-slot=toast-close]").focus();
        const seen = await viewport(page).evaluate((element, before) => {
          element.closest("dialog")!.close();
          return [element.parentNode === before, element.matches(":popover-open"), element.checkVisibility({ visibilityProperty: true })];
        }, home);
        expect(seen).toEqual([true, true, true]);
        await expect(button(page, "Open")).toBeFocused();
        await expect(page.locator("[data-toast=first]")).toBeVisible();
      });

    test("comes home from it too where a dialog sends no beforetoggle", async ({ page, visit }) => {
      await page.addInitScript(() => {
        window.addEventListener("beforetoggle", (event) => event.target instanceof HTMLDialogElement && event.stopImmediatePropagation(), true);
      });
      await visit("toast/InDialog");
      const home = await viewport(page).evaluateHandle((element) => element.parentNode);
      for (let turn = 0; turn < 2; turn += 1) {
        await button(page, "Open").click();
        await add(page, { id: "first", title: "First" });
        await expect(page.locator("dialog [data-toast=first]")).toBeVisible();
        const left = await viewport(page).evaluate((element) => {
          const dialog = element.closest("dialog")!;
          dialog.close();
          return !dialog.contains(element);
        });
        expect(left).toBe(false);
        await expect.poll(() => viewport(page).evaluate((element, before) => element.parentNode === before && element.matches(":popover-open"), home)).toBe(true);
        await expect(button(page, "Open")).toBeFocused();
        await page.locator("[data-toast=first] [data-slot=toast-close]").click();
        await expect(all(page)).toHaveCount(0);
      }
    });

    test("stands above it and can be used, and stays when it closes", async ({ page, visit }) => {
      await visit("toast/InDialog");
      await add(page, { id: "before", title: "Before it" });
      await button(page, "Open").click();
      await expect(page.locator("dialog")).toBeVisible();
      await add(page, { id: "in", title: "Toast in dialog", description: "This toast is in a dialog" });
      await expect(page.getByRole("dialog", { name: "Toast in dialog" })).toHaveAccessibleDescription("This toast is in a dialog");
      await page.locator("[data-toast=in]").hover();
      await page.locator("[data-toast=in] [data-slot=toast-close]").click();
      await expect(page.locator("[data-toast=in]")).toHaveCount(0);
      await expect(page.locator("dialog")).toBeVisible();
      await page.locator("[data-toast=before]").focus();
      await page.keyboard.press("Escape");
      await expect(all(page)).toHaveCount(0);
      await expect(page.locator("dialog")).toBeVisible();
      await add(page, { title: "After" });
      await button(page, "Inside").focus();
      await page.keyboard.press("Escape");
      await expect(page.locator("dialog")).toBeHidden();
      await expect(all(page)).toBeVisible();
    });

    test("one of high priority is an alert there too", async ({ page, visit }) => {
      await visit("toast/InDialog");
      await button(page, "Open").click();
      await add(page, { title: "High priority toast", description: "This is urgent", priority: "high" });
      await expect(all(page)).toHaveAttribute("aria-hidden", "true");
      await expect(page.getByRole("alert")).toHaveText("High priority toastThis is urgent");
    });
  });
});
