import type { Locator, Page } from "@playwright/test";
import { expect, holdIdle, settled, test } from "./support.ts";

const all = (page: Page): Locator => page.locator("[data-sonner-toast]");
const toaster = (page: Page, side = "right"): Locator => page.locator(`[data-sonner-toaster][data-x-position=${side}]`);
const said = (page: Page): Promise<string[]> => page.evaluate(() => window.said);
const middle = async (at: Locator): Promise<[number, number]> => {
  const box = (await at.boundingBox())!;
  return [box.x + box.width / 2, box.y + box.height / 2];
};
const pull = async (page: Page, x: number, y: number, rest = 0): Promise<void> => {
  const [left, top] = await middle(all(page).first());
  await page.mouse.move(left, top);
  await page.mouse.down();
  await page.mouse.move(left + x / 4, top + Math.sign(y) * Math.min(Math.abs(y) / 4, 20), { steps: 3 });
  const end = page.context().browser()!.browserType().name() === "firefox" ? Math.min(Math.max(top + y, 1), page.viewportSize()!.height - 1) : top + y;
  await page.mouse.move(left + x, end, { steps: 5 });
  await page.waitForTimeout(rest);
  await page.mouse.up();
};
const hold = (page: Page): Promise<void> => page.evaluate(() => void window.sonner("Held", { duration: Infinity }));

test.describe("Sonner", () => {
  test("shows what was said before its script came, each at its own Toaster", async ({ page }) => {
    const idle = await holdIdle(page);
    await page.goto("/sonner/Late/");
    await page.waitForFunction(() => window.sonner);
    await page.evaluate(() => {
      window.sonner("Closed again", { id: "gone" });
      window.sonner("First", { duration: Infinity });
      window.sonner.loading("Second", { id: "two" });
      window.sonner.success("Second, done", { id: "two", duration: Infinity });
      window.sonner("Elsewhere", { toasterId: "second", duration: Infinity });
      window.sonner.dismiss("gone");
    });
    await expect(all(page)).toHaveCount(0);
    await idle();
    await expect(toaster(page).locator("[data-title]")).toHaveText(["Second, done", "First"]);
    await expect(toaster(page, "left").locator("[data-title]")).toHaveText(["Elsewhere"]);
    await page.evaluate(() => void window.sonner("Third", { duration: Infinity }));
    await expect(all(page)).toHaveCount(4);
  });

  test("is there, and goes after its time", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.getByTestId("default-button").click();
    await expect(all(page)).toHaveCount(1);
    await expect(all(page)).toHaveCount(0, { timeout: 5000 });
  });

  test("shows each type with its icon, and an action", async ({ page, visit }) => {
    await visit("sonner/Basic");
    for (const type of ["success", "error", "info", "warning", "loading"] as const) {
      await page.evaluate((name) => void window.sonner[name](`My ${name} toast`), type);
      const one = page.locator(`[data-sonner-toast][data-type=${type}]`);
      await expect(one).toHaveText(`My ${type} toast`);
      await expect(one.locator("[data-icon] svg")).toHaveCount(1);
    }
    await page.evaluate(() => void window.sonner("My Message", { action: { label: "Action", onClick: () => window.said.push("action") } }));
    await expect(page.locator("[data-button]")).toHaveCount(1);
    await page.locator("[data-button]").click();
    expect(await said(page)).toEqual(["action"]);
    await expect(page.locator("[data-button]")).toHaveCount(0);
  });

  test("a promise loads and then has loaded", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.getByTestId("promise").click();
    await expect(page.getByText("Loading...")).toHaveCount(1);
    await expect(all(page)).toHaveAttribute("data-promise", "true");
    await expect(page.getByText("Loaded")).toHaveCount(1);
    await expect(all(page).locator(".sonner-loader")).toHaveAttribute("data-visible", "false");
    await expect(page.getByTestId("promise")).toHaveAttribute("data-finally", "1");
  });

  test("a promise that is rejected says so only to who unwraps it", async ({ page, visit }) => {
    await visit("sonner/Basic");
    const reason = await page.evaluate(async () => {
      const work = new Promise((_, fail) => setTimeout(() => fail(new Error("Promise rejected")), 100));
      window.sonner.promise(work, {});
      try {
        await window.sonner.promise(work, {}).unwrap();
        return "none";
      } catch (error) {
        return (error as Error).message;
      }
    });
    expect(reason).toBe("Promise rejected");
    await expect(all(page)).toHaveCount(0);
  });

  const extended = (page: Page, end: "resolve" | "reject"): Promise<void> =>
    page.evaluate((how) => {
      const work = new Promise<{ name: string }>((resolve, reject) => setTimeout(() => (how === "resolve" ? resolve({ name: "Sonner" }) : reject(new Error("Simulated error"))), 500));
      window.sonner.promise(work, {
        loading: "Loading...",
        success: (data) => ({ message: `${data.name} toast has been added`, description: "Custom description for the Success state" }),
        error: { message: "An error occurred", action: { label: "Retry", onClick: (event) => event.preventDefault() } },
        description: "Global description",
      });
    }, end);

  test("a promise takes options for its success", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await extended(page, "resolve");
    await expect(page.getByText("Loading...")).toHaveCount(1);
    await expect(page.getByText("Sonner toast has been added")).toHaveCount(1);
    await expect(page.getByText("Custom description for the Success state")).toHaveCount(1);
    await expect(page.getByText("Global description")).toHaveCount(0);
  });

  test("a promise takes options for its error", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await extended(page, "reject");
    await expect(page.getByText("Loading...")).toHaveCount(1);
    await expect(page.getByText("An error occurred")).toHaveCount(1);
    await expect(page.getByText("Retry")).toHaveCount(1);
    await page.getByText("Retry").click();
    await expect(page.getByText("An error occurred")).toHaveCount(1);
  });

  test("the error of a promise is given to the function", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.evaluate(
      () =>
        void window.sonner.promise(
          async () => {
            throw new Error("Not implemented");
          },
          { loading: "Saving project...", success: "Project saved", error: (reason) => `Error Raise: ${reason}` },
        ),
    );
    await expect(page.getByText("Error Raise: Error: Not implemented")).toHaveCount(1);
  });

  test("a response that is not ok is an error", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.evaluate(() => void window.sonner.promise(Promise.resolve(new Response("", { status: 500 })), { loading: "Loading...", success: "Fine", error: (reason) => `${reason}` }));
    await expect(all(page)).toHaveText("HTTP error! status: 500");
    await expect(all(page)).toHaveAttribute("data-type", "error");
  });

  test("shows an element of the page's own", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.getByTestId("custom").click();
    await expect(all(page).getByText("jsx")).toHaveCount(1);
    await expect(all(page)).toHaveAttribute("data-styled", "false");
  });

  test("goes when it is pulled down", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await hold(page);
    await pull(page, 0, 200);
    await expect(all(page)).toHaveAttribute("data-swipe-direction", "down");
    await expect(all(page)).toHaveCount(0);
  });

  test("goes when it is pulled up at the top", async ({ page, visit }) => {
    await visit("sonner/TopLeft");
    await hold(page);
    await settled(page);
    await pull(page, 0, -200);
    await expect(all(page)).toHaveCount(0);
  });

  test("goes to the side it stands at, and comes back from the other", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await hold(page);
    await settled(page);
    await pull(page, -100, 0, 400);
    await expect(all(page)).toHaveAttribute("data-swiping", "false");
    await expect(all(page)).toHaveCount(1);
    await pull(page, 150, 0);
    await expect(all(page)).toHaveAttribute("data-swipe-direction", "right");
    await expect(all(page)).toHaveCount(0);
  });

  test("one that cannot be dismissed stays when it is pulled, and at its buttons", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.evaluate(() => void window.sonner("My Toast", { dismissible: false, duration: Infinity, closeButton: true, cancel: { label: "Cancel", onClick: () => window.said.push("cancel") } }));
    await settled(page);
    await pull(page, 0, 300);
    await page.locator("[data-close-button]").click();
    await page.locator("[data-cancel]").click();
    await page.waitForTimeout(400);
    await expect(all(page)).toHaveCount(1);
    expect(await said(page)).toEqual([]);
  });

  test("a double click selects a word, and dragging on from it selects more and does not swipe", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.evaluate(() => void window.sonner("Selectable words in a toast", { duration: Infinity }));
    await settled(page);
    const box = (await page.locator("[data-title]").boundingBox())!;
    const y = box.y + box.height / 2;
    const chosen = (): Promise<string> => page.evaluate(() => getSelection()!.toString().trim());
    await page.mouse.dblclick(box.x + 10, y);
    expect(await chosen()).toBe("Selectable");
    await page.mouse.click(5, 5);
    await page.mouse.move(box.x + 10, y);
    await page.mouse.down();
    await page.mouse.up();
    await page.mouse.down({ clickCount: 2 });
    await page.mouse.move(box.x + 90, y, { steps: 5 });
    expect((await chosen()).length).toBeGreaterThan("Selectable".length);
    await page.mouse.up({ clickCount: 2 });
    await page.waitForTimeout(400);
    await expect(all(page)).toHaveCount(1);
    await expect(all(page)).toHaveAttribute("data-swiped", "false");
  });

  test("a pull selects no text", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await hold(page);
    await settled(page);
    await pull(page, 0, -60, 400);
    expect(await page.evaluate(() => getSelection()!.toString())).toBe("");
    await expect(all(page)).toHaveCount(1);
  });

  test("waits under the pointer", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.getByTestId("default-button").click();
    await expect(all(page)).toBeVisible();
    await all(page).hover();
    await page.waitForTimeout(5100);
    await expect(all(page)).toBeVisible();
    await expect(all(page)).toHaveCount(1);
  });

  test("stays when its time has no end", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await hold(page);
    await page.waitForTimeout(5100);
    await expect(all(page)).toBeVisible();
  });

  test("stays when the action prevents it", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.evaluate(() => void window.sonner("My Message", { action: { label: "Action", onClick: (event) => event.preventDefault() } }));
    await page.locator("[data-button]").click();
    await page.waitForTimeout(400);
    await expect(all(page)).toHaveCount(1);
  });

  test("tells that it closed by itself", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.getByTestId("auto-close-toast-callback").click();
    await expect(page.getByTestId("auto-close-el")).toHaveCount(1);
  });

  test("tells that it was dismissed", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.getByTestId("dismiss-toast-callback").click();
    await expect(all(page)).toBeVisible();
    await pull(page, 0, 300);
    await expect(page.getByTestId("dismiss-el")).toHaveCount(1);
  });

  test("takes the theme it is given, and follows it", async ({ page, visit }) => {
    await visit("sonner/Dark");
    await hold(page);
    await expect(toaster(page)).toHaveAttribute("data-sonner-theme", "dark");
    await visit("sonner/Basic");
    await hold(page);
    await expect(toaster(page)).toHaveAttribute("data-sonner-theme", "light");
    await page.getByTestId("theme-button").click();
    await expect(toaster(page)).toHaveAttribute("data-sonner-theme", "dark");
    await expect(all(page)).toHaveCount(1);
  });

  test("takes the theme of the system or of the page", async ({ page, visit }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await visit("sonner/System");
    await hold(page);
    await expect(toaster(page)).toHaveAttribute("data-sonner-theme", "dark");
    await page.emulateMedia({ colorScheme: "light" });
    await expect(toaster(page)).toHaveAttribute("data-sonner-theme", "light");
    await visit("sonner/Plain");
    await hold(page);
    await expect(toaster(page)).toHaveAttribute("data-sonner-theme", "light");
    await page.evaluate(() => document.documentElement.classList.add("dark"));
    await expect(toaster(page)).toHaveAttribute("data-sonner-theme", "dark");
  });

  test("gives the focus back to where it was", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.getByTestId("custom").focus();
    await page.keyboard.press("Enter");
    await expect(all(page)).toHaveCount(1);
    await page.getByTestId("dismiss-button").focus();
    await page.keyboard.press("Enter");
    await expect(all(page)).toHaveCount(0);
    await expect(page.getByTestId("custom")).toBeFocused();
  });

  test("takes its direction, before that of the page", async ({ page, visit }) => {
    await visit("sonner/Rtl");
    await hold(page);
    await expect(toaster(page)).toHaveAttribute("dir", "rtl");
    await visit("sonner/Basic");
    await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"));
    await hold(page);
    await expect(toaster(page)).toHaveAttribute("dir", "rtl");
    await visit("sonner/Ltr");
    await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"));
    await hold(page);
    await expect(toaster(page)).toHaveAttribute("dir", "ltr");
  });

  test("a second call with its id changes it", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.evaluate(() => {
      const id = window.sonner("My Unupdated Toast", { duration: 10_000 });
      window.sonner("My Updated Toast", { id, duration: 10_000 });
    });
    await expect(page.getByText("My Unupdated Toast")).toHaveCount(0);
    await expect(page.getByText("My Updated Toast")).toHaveCount(1);
  });

  test("a change of its time counts from the change", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.evaluate(() => {
      const id = window.sonner("Before", { duration: 10_000 });
      setTimeout(() => window.sonner("After", { id, duration: 1000 }), 3000);
    });
    await expect(page.getByText("Before")).toBeVisible();
    await page.waitForTimeout(3000);
    await expect(page.getByText("After")).toBeVisible();
    await expect(page.getByText("Before")).not.toBeVisible();
    await page.waitForTimeout(1300);
    await expect(page.getByText("After")).not.toBeVisible();
  });

  test("the buttons take the style of the toaster", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.evaluate(() => void window.sonner("Both", { duration: Infinity, action: { label: "Action" }, cancel: { label: "Cancel" } }));
    await expect(page.locator("[data-cancel]")).toHaveCSS("background-color", "rgb(254, 226, 226)");
    await expect(page.locator("[data-action]")).toHaveCSS("background-color", "rgb(219, 239, 255)");
    await page.locator("[data-cancel]").click();
    await expect(all(page)).toHaveCount(0);
  });

  test("shows a description that is a text or an element", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.evaluate(() => {
      window.sonner("Custom Description", { description: "string description" });
      const node = document.createElement("b");
      node.textContent = "This is my custom description";
      window.sonner("Custom Description", { description: node });
      window.sonner(() => "made by a function");
    });
    await expect(page.locator("[data-description]").getByText("string description")).toHaveCount(1);
    await expect(page.locator("[data-description] b")).toHaveText("This is my custom description");
    await expect(page.getByText("made by a function")).toHaveCount(1);
  });

  test("takes other names for a screen reader", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.getByRole("button", { name: "With custom ARIA labels" }).click();
    await expect(page.getByText("Toast with custom ARIA labels")).toHaveCount(1);
    await expect(page.getByLabel("Notices")).toHaveCount(1);
    await expect(page.getByLabel("Yeet the notice", { exact: true })).toHaveCount(1);
  });

  test("a toast stands in the toaster it names, or in the one without a name", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.evaluate(() => {
      window.sonner("Secondary Toaster Toast", { toasterId: "secondary" });
      window.sonner("Global Toaster Toast");
    });
    await expect(toaster(page, "left")).toHaveText("Secondary Toaster Toast");
    await expect(toaster(page, "left").locator("li")).toHaveClass(/secondary-toaster/);
    await expect(toaster(page)).toHaveText("Global Toaster Toast");
  });

  test("takes an id for tests, and keeps it while a promise goes on", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.evaluate(() => {
      window.sonner("Plain");
      window.sonner("Toast with test ID", { testId: "my-test-toast" });
      window.sonner.promise(new Promise((done) => setTimeout(done, 1000)), { loading: "Loading...", success: "Loaded", error: "Error", testId: "promise-test-toast" });
    });
    await expect(page.getByTestId("my-test-toast")).toBeVisible();
    await expect(page.getByTestId("my-test-toast")).toHaveText("Toast with test ID");
    await expect(all(page).filter({ hasText: "Plain" })).not.toHaveAttribute("data-testid");
    await expect(page.getByTestId("promise-test-toast")).toHaveText("Loading...");
    await expect(page.getByTestId("promise-test-toast")).toHaveText("Loaded");
  });

  test("stacks three, opens under the pointer, and hides the rest", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.evaluate(() => ["a", "b", "c", "d"].forEach((name) => window.sonner(name, { duration: Infinity })));
    await expect(all(page)).toHaveText(["d", "c", "b", "a"]);
    await expect(all(page).nth(3)).toHaveAttribute("data-visible", "false");
    await expect(all(page).nth(2)).toHaveAttribute("data-visible", "true");
    await settled(page);
    const front = (await all(page).first().boundingBox())!;
    expect(Math.abs((await all(page).nth(1).boundingBox())!.y - front.y)).toBeLessThan(30);
    expect(Math.round(1280 - front.x - front.width)).toBe(32);
    expect(Math.round(720 - front.y - front.height)).toBe(32);
    expect(front.width).toBe(356);
    await all(page).first().hover();
    await expect(all(page).nth(1)).toHaveAttribute("data-expanded", "true");
    await settled(page);
    const next = (await all(page).nth(1).boundingBox())!;
    expect(Math.round(front.y - next.y - next.height)).toBe(14);
    await page.mouse.move(5, 300);
    await expect(all(page).first()).toHaveAttribute("data-expanded", "false");
  });

  test("the hotkey opens the stack and takes the focus, escape closes it", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.evaluate(() => ["a", "b"].forEach((name) => window.sonner(name, { duration: Infinity })));
    await page.getByTestId("default-button").focus();
    await page.keyboard.press("Alt+KeyT");
    await expect(toaster(page)).toBeFocused();
    await expect(all(page).first()).toHaveAttribute("data-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(all(page).first()).toHaveAttribute("data-expanded", "false");
  });

  test("a toast may stand at another place", async ({ page, visit }) => {
    await visit("sonner/Basic");
    await page.evaluate(() => {
      window.sonner("usual");
      window.sonner("other", { position: "top-center" });
    });
    await settled(page);
    await expect(toaster(page, "center")).toHaveText("other");
    await expect(toaster(page)).toHaveText("usual");
    const [x] = await middle(all(page).filter({ hasText: "other" }));
    expect(Math.abs(x - 640)).toBeLessThan(2);
  });

  test("dismisses one or all, and knows which are left", async ({ page, visit }) => {
    await visit("sonner/Basic");
    const left = await page.evaluate(() => {
      window.sonner("a", { id: "a", onDismiss: ({ id }) => window.said.push(`${id}`) });
      window.sonner("b", { id: "b" });
      window.sonner.dismiss("a");
      return [window.sonner.getToasts().map(({ id }) => id), window.sonner.getHistory().map(({ id }) => id)];
    });
    expect(left).toEqual([["b"], ["a", "b"]]);
    expect(await said(page)).toEqual(["a"]);
    await expect(all(page)).toHaveText(["b"]);
    await page.evaluate(() => void window.sonner.dismiss());
    await expect(all(page)).toHaveCount(0);
  });

  test("takes classes, icons, colours, a gap, a hotkey and directions", async ({ page, visit }) => {
    await visit("sonner/Styled");
    await page.evaluate(() => {
      window.sonner.success("One", { duration: Infinity, description: "More", class: "own", classNames: { title: "its" } });
      window.sonner("Two", { duration: Infinity });
    });
    const one = all(page).filter({ hasText: "One" });
    await expect(one).toHaveClass(/one own two good/);
    await expect(one.locator("[data-title]")).toHaveClass("name its");
    await expect(one.locator("[data-description]")).toHaveClass("text");
    await expect(one.getByTestId("close-icon")).toHaveCount(1);
    await expect(one.getByTestId("success-icon")).toHaveCount(1);
    await expect(one).toHaveAttribute("data-rich-colors", "true");
    await expect(one).toHaveAttribute("data-expanded", "true");
    await expect(toaster(page)).toHaveClass(/mine/);
    await expect(all(page).filter({ hasText: "Two" })).toHaveCSS("background-color", "rgb(1, 2, 3)");
    await settled(page);
    const [front, back] = [(await all(page).first().boundingBox())!, (await one.boundingBox())!];
    expect(Math.round(front.y - back.y - back.height)).toBe(20);
    await page.keyboard.press("Control+KeyM");
    await expect(toaster(page)).toBeFocused();
    await one.locator("[data-close-button]").click();
    await expect(all(page)).toHaveCount(1);
    await pull(page, 100, 0, 400);
    await page.waitForTimeout(400);
    await expect(all(page)).toHaveCount(1);
    await pull(page, -100, 0);
    await expect(all(page)).toHaveCount(0);
  });
});
