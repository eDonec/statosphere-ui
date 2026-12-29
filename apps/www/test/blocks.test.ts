import { expect, type Page, test } from "@playwright/test";
import { choose } from "./choose";

const viewer = async (page: Page, name: string) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/blocks/login/");
  const block = page.locator(`#${name}`);
  await block.scrollIntoViewIfNeeded();
  const width = async () => Math.round((await block.locator("iframe").boundingBox())!.width);
  return { block, width };
};

test("the frames of far blocks wait", async ({ page }) => {
  await viewer(page, "login-01");
  const frames = page.locator("iframe");
  await expect(frames).toHaveCount(5);
  for (const frame of await frames.all()) await expect(frame).toHaveAttribute("loading", "lazy");
});

test("the width of a block follows the buttons, the pointer and the keyboard", async ({ page }) => {
  const { block, width } = await viewer(page, "login-03");
  const full = await width();
  await block.getByRole("button", { name: "Tablet" }).click();
  await expect.poll(async () => (await width()) / full).toBeCloseTo(0.6, 1);
  await block.getByRole("button", { name: "Mobile" }).click();
  await expect.poll(async () => (await width()) / full).toBeCloseTo(0.3, 1);
  const narrow = await width();
  const handle = block.getByRole("separator", { name: "Width of the preview" });
  await handle.evaluate((element) => element.scrollIntoView({ block: "center" }));
  const box = (await handle.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + 300, box.y + box.height / 2, { steps: 8 });
  await page.mouse.up();
  expect(await width()).toBeGreaterThan(narrow + 250);
  await handle.press("End");
  await expect.poll(width).toBe(full);
});

test("the code of a block is shown and copied file by file", async ({ page }) => {
  const written: string[] = [];
  await page.exposeFunction("keep", (text: string) => void written.push(text));
  await page.addInitScript(() => {
    navigator.clipboard.writeText = (window as unknown as { keep(text: string): Promise<void> }).keep;
  });
  const { block } = await viewer(page, "login-03");
  const copied = async () => written.at(-1);
  await block.getByRole("tab", { name: "Code" }).click();
  await block.getByRole("button", { name: "login-form.tsx" }).click();
  await expect(block.locator("figure:visible figcaption")).toContainText("src/components/login-form.tsx");
  await block.getByRole("button", { name: "Copy the file" }).locator("visible=true").click();
  await expect.poll(copied).toContain("export function LoginForm");
  expect(await copied()).toContain("@/components/ui/button");
  expect(await copied()).not.toContain("@statosphere/ui");
  await block.getByRole("button", { name: /npx/ }).click();
  await expect.poll(copied).toMatch(/^npx .*login-03$/);
});

test("a block alone has no script", async ({ page }) => {
  await page.goto("/view/vega/login-01/");
  await expect(page.getByText("Login to your account", { exact: true })).toBeVisible();
  expect(await page.locator('script[type="module"]').count()).toBe(0);
});

test("one choice switches every notification", async ({ page }) => {
  await page.goto("/preview/preview-02/");
  const all = page.getByLabel("Select all");
  expect(await all.evaluate((box: HTMLInputElement) => box.indeterminate)).toBe(true);
  await all.click();
  for (const name of ["Transaction alerts", "Security alerts", "Goal milestones", "Market updates"]) await expect(page.getByLabel(name)).toBeChecked();
  await page.getByLabel("Goal milestones").click();
  expect(await all.evaluate((box: HTMLInputElement) => box.indeterminate)).toBe(true);
});

test("the shades follow their buttons", async ({ page }) => {
  await page.goto("/preview/preview-02/");
  const card = page.locator("[data-slot=card]", { hasText: "Roller Shades" });
  await card.getByRole("button", { name: "Closed" }).click();
  await expect(card.getByRole("slider")).toHaveValue("100");
  await expect(card.getByRole("button", { name: "Closed" })).toHaveAttribute("aria-pressed", "true");
});

test("a scene sets the four sliders of the light", async ({ page }) => {
  await page.goto("/preview/preview-02/");
  const card = page.locator("[data-slot=card]", { hasText: "Kitchen Island" });
  await card.getByRole("button", { name: "Dining" }).click();
  await expect.poll(() => card.getByRole("slider").evaluateAll((all) => all.map((one) => (one as HTMLInputElement).value))).toEqual(["50", "40", "20", "60"]);
});

test("the version of the documentation is switched", async ({ page }) => {
  await page.goto("/view/vega/sidebar-01/");
  const button = page.getByRole("button", { name: /Documentation/ });
  await expect(button).toContainText("v1.0.1");
  await button.click();
  await page.getByRole("menuitem", { name: "v2.0.0-beta1" }).click();
  await expect(button).toContainText("v2.0.0-beta1");
});

test("the team is switched, a group unfolds and the sidebar shrinks to its icons", async ({ page }) => {
  await page.goto("/view/vega/sidebar-07/");
  await page.getByRole("button", { name: /Acme Inc/ }).click();
  await page.getByRole("menuitem", { name: /Evil Corp/ }).click();
  await expect(page.getByRole("button", { name: /Evil Corp/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "Genesis" })).toBeHidden();
  await page.getByRole("button", { name: "Models" }).click();
  await expect(page.getByRole("link", { name: "Genesis" })).toBeVisible();
  const inset = page.getByRole("main");
  const before = (await inset.boundingBox())!.x;
  await page.locator("[data-slot=sidebar-trigger]").click();
  await expect.poll(async () => (await inset.boundingBox())!.x).toBeLessThan(before - 150);
});

test("on a phone the menu of a project opens under its button", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/view/vega/sidebar-07/");
  await page.locator("[data-slot=sidebar-trigger]").click();
  const user = page.getByRole("button", { name: /Acme Inc/ });
  await user.click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();
  await menu.evaluate((element) => Promise.all(element.getAnimations({ subtree: true }).map(({ finished }) => finished)));
  const [below, above] = [(await menu.boundingBox())!, (await user.boundingBox())!];
  expect(below.y).toBeGreaterThanOrEqual(above.y + above.height);
  expect(below.x + below.width).toBeLessThanOrEqual(390);
});

test("the button in the header folds the sidebar", async ({ page }) => {
  await page.goto("/view/vega/sidebar-16/");
  const link = page.getByRole("link", { name: "Design Engineering" });
  await expect(link).toBeInViewport();
  await page.getByRole("button", { name: "Toggle Sidebar" }).first().click();
  await expect(link).not.toBeInViewport();
});

test("the actions of a page stand open, and Escape closes them", async ({ page }) => {
  await page.goto("/view/vega/sidebar-10/");
  const actions = page.getByRole("dialog");
  await expect(actions.getByRole("button", { name: "Turn into wiki" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(actions).toBeHidden();
});

test("the preview opens an alert dialog and the ways to clone", async ({ page }) => {
  await page.setViewportSize({ width: 1800, height: 1200 });
  await page.goto("/preview/preview/");
  await page.getByRole("button", { name: "Alert Dialog" }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("alertdialog")).toBeHidden();
  await page.getByRole("tab", { name: "Local" }).click();
  await page.getByRole("tab", { name: "SSH" }).click();
  await expect(page.locator("#ssh-url")).toHaveValue("git@github.com:shadcn-ui/ui.git");
});

test("the settings stand open, and their button opens them again", async ({ page }) => {
  await page.goto("/view/vega/sidebar-13/");
  const settings = page.getByRole("dialog", { name: "Settings" });
  await expect(settings).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(settings).toBeHidden();
  await page.getByRole("button", { name: "Open Dialog" }).click();
  await expect(settings.getByRole("link", { name: "Notifications" })).toBeVisible();
});

test("the items of a menu in the sidebar are links", async ({ page }) => {
  await page.goto("/view/vega/sidebar-06/");
  await page.getByRole("button", { name: "Getting Started" }).click();
  const item = page.getByRole("menuitem", { name: "Installation" });
  await expect(item).toHaveAttribute("href", "#");
  expect(await item.evaluate((element) => element.tagName)).toBe("A");
  await item.press("Enter");
  await expect(item).toBeHidden();
  expect(new URL(page.url()).hash || page.url().slice(-1)).toBe("#");
});

test("each folder of the inbox names itself and shows its mails", async ({ page }) => {
  await page.goto("/view/vega/sidebar-09/");
  const mails = page.locator('[data-slot="sidebar-group-content"] a');
  await expect(mails.filter({ visible: true })).toHaveCount(10);
  await page.getByRole("button", { name: "Sent" }).click();
  await expect(page.locator('[data-slot="sidebar-header"]').getByText("Sent", { exact: true })).toBeVisible();
  await expect.poll(() => mails.filter({ visible: true }).count()).toBeGreaterThanOrEqual(5);
});

test.describe("dashboard-01", () => {
  const rowsOf = (page: Page) => page.locator("tbody tr[data-row]").filter({ visible: true });

  test.beforeEach(async ({ page }) => {
    await page.goto("/view/vega/dashboard-01/");
  });

  test("has the rows of the first page in its HTML, and makes the others when they are asked for", async ({ page, request }) => {
    const html = await (await request.get("/view/vega/dashboard-01/")).text();
    expect(html.match(/<tr[^>]* data-row=/g)).toHaveLength(10);
    await page.getByRole("button", { name: /next page/i }).click();
    const made = rowsOf(page).nth(3);
    await expect(rowsOf(page)).toHaveCount(10);
    await expect(made).toContainText("Customer Feedback and Satisfaction Levels");
    await made.locator('[data-slot="dropdown-menu-trigger"]').click();
    await expect(page.getByRole("menuitem").filter({ visible: true })).toHaveText(["Edit", "Make a copy", "Favorite", "Delete"]);
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Customer Feedback and Satisfaction Levels" }).click();
    await expect(page.getByRole("dialog").getByLabel("Header")).toHaveValue("Customer Feedback and Satisfaction Levels");
  });

  test("selects rows and turns the pages", async ({ page }) => {
    const rows = rowsOf(page);
    await rows.first().getByRole("checkbox").click();
    await expect(page.getByText("1 of 68 row(s) selected.")).toBeVisible();
    await page.locator("thead").getByRole("checkbox").click();
    await expect(page.getByText("10 of 68 row(s) selected.")).toBeVisible();
    await page.getByRole("button", { name: /next page/i }).click();
    await expect(page.getByText("Page 2 of 7")).toBeVisible();
    await expect(rows.first()).not.toContainText("Cover page");
    await page.locator("#rows-per-page").click();
    await choose(page.getByRole("option", { name: "20" }));
    await expect(rows).toHaveCount(20);
    await expect(page.getByText("Page 1 of 4")).toBeVisible();
  });

  test("hides a column", async ({ page }) => {
    await page.getByRole("button", { name: "Columns" }).click();
    await choose(page.getByRole("menuitemcheckbox", { name: "status" }));
    await page.keyboard.press("Escape");
    await expect(page.locator("thead")).not.toContainText("Status", { useInnerText: true });
    await expect(rowsOf(page).first()).not.toContainText("In Process", { useInnerText: true });
  });

  test("saves a number with a toast", async ({ page }) => {
    await page.waitForLoadState("networkidle");
    await page.locator('input[id$="-target"]').first().press("Enter");
    const toast = page.locator("[data-sonner-toast]");
    await expect(toast).toContainText("Saving Cover page");
    await expect(toast).toContainText("Done");
  });

  test("gives each row its menu and its reviewer", async ({ page }) => {
    await rowsOf(page).nth(1).locator('[data-slot="dropdown-menu-trigger"]').click();
    await expect(page.getByRole("menuitem").filter({ visible: true })).toHaveText(["Edit", "Make a copy", "Favorite", "Delete"]);
    await page.keyboard.press("Escape");
    const reviewer = rowsOf(page).filter({ hasText: "Innovation and Advantages" }).locator('[data-slot="select-trigger"]');
    await reviewer.click();
    await choose(page.getByRole("option", { name: "Jamik Tashpulatov" }).filter({ visible: true }));
    await expect(reviewer).toContainText("Jamik Tashpulatov");
  });

  test("opens each section in the drawer", async ({ page }) => {
    const drawer = page.getByRole("dialog");
    for (const name of ["Executive summary", "Capabilities"]) {
      await page.getByRole("button", { name, exact: true }).click();
      await expect(drawer.getByLabel("Header")).toHaveValue(name);
      await page.keyboard.press("Escape");
      await expect(drawer).toBeHidden();
    }
  });

  test("moves a row with the pointer and with the keys", async ({ page }) => {
    const rows = rowsOf(page);
    const handle = rows.first().locator("[data-handle]");
    await rows.nth(3).scrollIntoViewIfNeeded();
    const from = (await handle.boundingBox())!;
    const to = (await rows.nth(2).locator("[data-handle]").boundingBox())!;
    await page.mouse.move(from.x + 5, from.y + 5);
    await page.mouse.down();
    await page.mouse.move(to.x + 5, to.y + 10, { steps: 10 });
    await page.mouse.up();
    await expect(rows.nth(2)).toContainText("Cover page");
    await expect(rows.first()).toContainText("Table of contents");
    await rows.nth(2).locator("[data-handle]").focus();
    await page.keyboard.press("Space");
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("Space");
    await expect(rows.first()).toContainText("Cover page");
  });

  test.describe("dragging a row", () => {
    test.beforeEach(({ page }) => page.waitForLoadState("networkidle"));

    const names = (page: Page) => rowsOf(page).evaluateAll((rows) => rows.map((row) => (row as HTMLElement).dataset.row));
    const grip = (page: Page, at: number) => rowsOf(page).nth(at).locator("[data-handle]");
    const byKeys = async (page: Page, id: string, by: number) => {
      const handle = page.locator(`[data-row="${id}"] [data-handle]`);
      await handle.focus();
      await page.keyboard.press("Space");
      for (let step = 0; step < Math.abs(by); step++) await page.keyboard.press(by > 0 ? "ArrowDown" : "ArrowUp");
      await page.keyboard.press("Space");
      await expect(page.locator(`[data-row="${id}"]`)).not.toHaveAttribute("data-dragging");
    };
    const moveBy = async (page: Page, x: number, y: number) => {
      const box = (await grip(page, 0).boundingBox())!;
      const row = rowsOf(page).first();
      const was = (await row.boundingBox())!;
      const [left, top] = [Math.round(box.x) + 5, Math.round(box.y) + 5];
      await page.mouse.move(left, top);
      await page.mouse.down();
      await page.mouse.move(left + x, top + y, { steps: 5 });
      const now = (await row.boundingBox())!;
      return [Math.round(now.x - was.x), Math.round(now.y - was.y)];
    };
    const index = async (page: Page, id: string) => (await names(page)).indexOf(id);

    test.describe("Sortable Vertical List", () => {
      test("moves down once, and twice in a row", async ({ page }) => {
        const [id] = (await names(page)) as [string];
        await byKeys(page, id, 1);
        await expect.poll(() => index(page, id)).toBe(1);
        await byKeys(page, id, 2);
        await expect.poll(() => index(page, id)).toBe(3);
      });

      test("does not go past the last index, nor below the first", async ({ page }) => {
        const all = (await names(page)) as string[];
        await byKeys(page, all[0]!, -1);
        expect(await names(page)).toEqual(all);
        await byKeys(page, all[0]!, all.length);
        await expect.poll(() => names(page)).toEqual([...all.slice(1), all[0]]);
        await byKeys(page, all[0]!, 1);
        expect(await index(page, all[0]!)).toBe(all.length - 1);
        await byKeys(page, all[0]!, -all.length);
        await expect.poll(() => names(page)).toEqual(all);
      });

      test("moves up once", async ({ page }) => {
        const id = (await names(page))[5] as string;
        await byKeys(page, id, -1);
        await expect.poll(() => index(page, id)).toBe(4);
      });

      test("moves several times in both directions", async ({ page }) => {
        const id = (await names(page))[5] as string;
        let at = 5;
        for (const by of [-4, 4, -1, 3, -20, 2]) {
          await byKeys(page, id, by);
          at = Math.max(0, Math.min(9, at + by));
          await expect.poll(() => index(page, id)).toBe(at);
        }
      });
    });

    test("follows the pointer up and down only, by its handle only", async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 2000 });
      const before = await names(page);
      for (const [x, y] of [[100, 150], [200, 300], [-100, -150]] as const) {
        expect(await moveBy(page, x, y)).toEqual([0, y]);
        await page.keyboard.press("Escape");
        await page.mouse.up();
        await expect.poll(() => rowsOf(page).first().evaluate((row) => getComputedStyle(row).translate)).toMatch(/^(none|0px)$/);
        expect(await names(page)).toEqual(before);
      }
      const cell = (await rowsOf(page).first().locator("td").nth(2).boundingBox())!;
      await page.mouse.move(cell.x + 200, cell.y + cell.height - 4);
      await page.mouse.down();
      await page.mouse.move(cell.x + 200, cell.y + 160, { steps: 5 });
      await expect(page.locator("[data-dragging]")).toHaveCount(0);
      await page.mouse.up();
      expect(await names(page)).toEqual(before);
    });

    test("puts the row back on Escape, when the focus leaves, and when the window changes or hides", async ({ page }) => {
      const before = await names(page);
      const undo = [
        () => page.keyboard.press("Escape"),
        () => page.evaluate(() => (document.activeElement as HTMLElement).blur()),
        () => page.evaluate(() => window.dispatchEvent(new Event("resize"))),
        () => page.evaluate(() => document.dispatchEvent(new Event("visibilitychange", { bubbles: true }))),
      ];
      for (const back of undo) {
        await grip(page, 0).focus();
        await page.keyboard.press("Enter");
        await page.keyboard.press("ArrowDown");
        await expect(page.locator("[data-dragging]")).toHaveCount(1);
        await back();
        await expect(page.locator("[data-dragging]")).toHaveCount(0);
        expect(await names(page)).toEqual(before);
      }
      for (const back of undo.slice(2)) {
        await moveBy(page, 0, 100);
        await expect(page.locator("[data-dragging]")).toHaveCount(1);
        await back();
        await expect(page.locator("[data-dragging]")).toHaveCount(0);
        await page.mouse.up();
        expect(await names(page)).toEqual(before);
      }
    });

    test("drops the row on Tab, and keeps the focus on its handle", async ({ page }) => {
      const id = (await names(page))[0] as string;
      await grip(page, 0).focus();
      await page.keyboard.press("Space");
      await expect(grip(page, 0)).toHaveAttribute("aria-pressed", "true");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Tab");
      await expect.poll(() => index(page, id)).toBe(1);
      await expect(grip(page, 1)).toBeFocused();
      await expect(grip(page, 1)).not.toHaveAttribute("aria-pressed");
    });

    test("keeps the row while the pointer is outside the window, and drops it there", async ({ page, browserName }) => {
      await page.setViewportSize({ width: 1280, height: 2000 });
      const id = (await names(page))[2] as string;
      const box = (await grip(page, 2).boundingBox())!;
      await page.evaluate(() => addEventListener("pointerdown", (event) => Object.assign(window, { pointerId: event.pointerId })));
      await page.mouse.move(box.x + 5, box.y + 5);
      await page.mouse.down();
      const outside = async (type: "pointermove" | "pointerup", down: number) => {
        if (browserName !== "firefox") return type === "pointerup" ? page.mouse.up() : page.mouse.move(-40, box.y + down, { steps: 5 });
        await grip(page, 2).evaluate(
          (handle, [type, y]) => {
            const { pointerId } = window as unknown as { pointerId: number };
            if (!handle.hasPointerCapture(pointerId)) throw new Error("The handle does not hold the pointer.");
            handle.dispatchEvent(new PointerEvent(type as string, { bubbles: true, pointerId, isPrimary: true, clientX: -40, clientY: y as number }));
          },
          [type, box.y + down],
        );
      };
      await page.mouse.move(box.x + 5, box.y + 30);
      await outside("pointermove", 60);
      await expect(page.locator("[data-dragging]")).toHaveCount(1);
      await outside("pointermove", 115);
      await outside("pointerup", 115);
      await expect(page.locator("[data-dragging]")).toHaveCount(0);
      await expect.poll(() => index(page, id)).toBe(4);
    });

    test("follows one finger, and no second one", async ({ page, browserName }) => {
      await page.setViewportSize({ width: 1280, height: 2000 });
      const id = (await names(page))[0] as string;
      const box = (await grip(page, 0).boundingBox())!;
      const top = (await rowsOf(page).first().boundingBox())!.y;
      const [x, y] = [box.x + 10, box.y + 10];
      if (browserName === "chromium") {
        const client = await page.context().newCDPSession(page);
        const send = (type: string, ...at: number[]) => client.send("Input.dispatchTouchEvent", { type: type as "touchStart", touchPoints: at.map((down, id) => ({ x: x + id * 300, y: y + down, id })) });
        await send("touchStart", 0);
        await send("touchMove", 60);
        await send("touchStart", 60, 0);
        await send("touchMove", 110, 400);
        await expect.poll(async () => Math.round((await rowsOf(page).first().boundingBox())!.y - top)).toBe(110);
        await send("touchEnd");
      } else {
        await grip(page, 0).evaluate((handle, [x, y]) => {
          handle.setPointerCapture = () => {};
          const send = (type: string, down: number, isPrimary = true) =>
            handle.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerType: "touch", pointerId: isPrimary ? 7 : 8, isPrimary, clientX: x, clientY: y! + down }));
          send("pointerdown", 0);
          send("pointermove", 60);
          send("pointerdown", 0, false);
          send("pointermove", 110);
          send("pointermove", 400, false);
          send("pointerup", 400, false);
        }, [x, y]);
        expect(Math.round((await rowsOf(page).first().boundingBox())!.y - top)).toBe(110);
        await grip(page, 0).dispatchEvent("pointerup", { pointerType: "touch", pointerId: 7, isPrimary: true });
      }
      await expect.poll(() => index(page, id)).toBe(2);
    });

    test("says to a screen reader what happens", async ({ page }) => {
      const [one, two] = (await names(page)) as [string, string];
      const said = page.locator("[data-slot=table-container]").locator("xpath=..").locator("[aria-live=assertive]");
      await expect(grip(page, 0)).toHaveAccessibleDescription(/press the space bar\. While dragging, use the arrow keys/);
      await grip(page, 0).focus();
      await page.keyboard.press("Space");
      await expect(said).toHaveText(`Picked up draggable item ${one}.`);
      await page.keyboard.press("ArrowDown");
      await expect(said).toHaveText(`Draggable item ${one} was moved over droppable area ${two}.`);
      await page.keyboard.press("Space");
      await expect(said).toHaveText(`Draggable item ${one} was dropped over droppable area ${two}`);
      await page.keyboard.press("Space");
      await page.keyboard.press("Escape");
      await expect(said).toHaveText(`Dragging was cancelled. Draggable item ${one} was dropped.`);
    });

    test("scrolls the page while the pointer is at its edge", async ({ page }) => {
      await page.setViewportSize({ width: 1200, height: 420 });
      await grip(page, 0).evaluate((handle) => handle.scrollIntoView({ block: "center" }));
      const id = (await names(page))[0] as string;
      const before = await page.evaluate(() => scrollY);
      const box = (await grip(page, 0).boundingBox())!;
      await page.mouse.move(box.x + 5, box.y + 5);
      await page.mouse.down();
      await page.mouse.move(box.x + 5, 410, { steps: 5 });
      await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before + 100);
      await page.mouse.up();
      await expect.poll(() => index(page, id)).toBeGreaterThan(4);
    });
  });
});
