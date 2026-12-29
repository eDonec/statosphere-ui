import type { Page } from "@playwright/test";
import { expect, settled, test } from "./support.ts";

const small = { width: 390, height: 800 };
const root = (page: Page) => page.locator("[data-slot=sidebar][data-side]").first();
const container = (page: Page) => page.locator("[data-slot=sidebar-container]").first();
const gap = (page: Page) => page.locator("[data-slot=sidebar-gap]").first();
const sheet = (page: Page) => page.getByRole("dialog", { name: "Sidebar" });
const trigger = (page: Page) => page.locator("[data-slot=sidebar-trigger]").first();
const cookie = async (page: Page, name = "sidebar_state") => (await page.context().cookies()).find((one) => one.name === name);
const boxOf = async (locator: ReturnType<typeof root>) => (await locator.boundingBox())!;

test.describe("Sidebar", () => {
  test("is open at first, and the trigger closes and opens it", async ({ page, visit }) => {
    await visit("sidebar/Basic");
    await expect(root(page)).toHaveAttribute("data-state", "expanded");
    await expect(root(page)).toHaveAttribute("data-collapsible", "");
    expect(await boxOf(container(page))).toEqual({ x: 0, y: 0, width: 256, height: 720 });
    expect((await boxOf(gap(page))).width).toBe(256);
    await trigger(page).click();
    await expect(root(page)).toHaveAttribute("data-state", "collapsed");
    await expect(root(page)).toHaveAttribute("data-collapsible", "offcanvas");
    await settled(page);
    expect((await boxOf(container(page))).x).toBe(-256);
    expect((await boxOf(gap(page))).width).toBe(0);
    await trigger(page).click();
    await expect(root(page)).toHaveAttribute("data-state", "expanded");
  });

  test("defaultOpen={false} starts closed", async ({ page, visit }) => {
    await visit("sidebar/Closed");
    await expect(root(page)).toHaveAttribute("data-state", "collapsed");
    expect((await boxOf(container(page))).x).toBe(-256);
    await trigger(page).click();
    await expect(root(page)).toHaveAttribute("data-state", "expanded");
  });

  test("the rail toggles, is out of the tab order and has a name", async ({ page, visit }) => {
    await visit("sidebar/Icons");
    const rail = page.locator("[data-slot=sidebar-rail]");
    await expect(rail).toHaveAccessibleName("Toggle Sidebar");
    await expect(rail).toHaveAttribute("tabindex", "-1");
    await expect(rail).toHaveCSS("cursor", "w-resize");
    await rail.click();
    await expect(root(page)).toHaveAttribute("data-state", "collapsed");
    await expect(rail).toHaveCSS("cursor", "e-resize");
    await settled(page);
    await rail.click();
    await expect(root(page)).toHaveAttribute("data-state", "expanded");
  });

  for (const key of ["Control+b", "Meta+b"])
    test(`${key} toggles and keeps the browser from its own use of it`, async ({ page, visit }) => {
      await visit("sidebar/Basic");
      await page.evaluate(() => addEventListener("keydown", (event) => event.key === "b" && document.body.setAttribute("data-prevented", `${event.defaultPrevented}`)));
      await page.keyboard.press(key);
      await expect(root(page)).toHaveAttribute("data-state", "collapsed");
      await expect(page.locator("body")).toHaveAttribute("data-prevented", "true");
      await page.keyboard.press(key);
      await expect(root(page)).toHaveAttribute("data-state", "expanded");
    });

  test("b alone, and another key with Control, do nothing", async ({ page, visit }) => {
    await visit("sidebar/Basic");
    await page.getByLabel("Search").fill("a");
    await page.keyboard.press("b");
    await page.keyboard.press("Control+c");
    await expect(page.getByLabel("Search")).toHaveValue("ab");
    await expect(root(page)).toHaveAttribute("data-state", "expanded");
  });

  test("collapsible=icon keeps the icons and hides the rest", async ({ page, visit }) => {
    await visit("sidebar/Icons");
    const button = page.getByRole("button", { name: "Travel" });
    await trigger(page).click();
    await settled(page);
    expect((await boxOf(container(page))).width).toBe(48);
    expect((await boxOf(gap(page))).width).toBe(48);
    expect(await boxOf(button)).toMatchObject({ width: 32, height: 32 });
    await expect(page.getByText("24")).toBeHidden();
    await expect(page.locator("[data-slot=sidebar-group-action]")).toBeHidden();
    await expect(page.locator("[data-slot=sidebar-menu-action]")).toBeHidden();
    await expect(page.locator("[data-slot=sidebar-menu-sub]")).toBeHidden();
    await expect(page.locator("[data-slot=sidebar-group-label]")).toHaveCSS("opacity", "0");
    await expect(page.locator("[data-slot=sidebar-content]")).toHaveCSS("overflow", "hidden");
  });

  test("side=right stands and leaves on the right", async ({ page, visit }) => {
    await visit("sidebar/Right");
    expect((await boxOf(container(page))).x).toBe(1024);
    await trigger(page).click();
    await settled(page);
    expect((await boxOf(container(page))).x).toBe(1280);
  });

  test("variant=floating has a frame and room around it, also as icons", async ({ page, visit }) => {
    await visit("sidebar/Floating");
    await expect(container(page)).toHaveCSS("padding", "8px");
    await expect(container(page)).toHaveCSS("border-right-width", "0px");
    await expect(page.locator("[data-slot=sidebar-inner]")).not.toHaveCSS("border-radius", "0px");
    await trigger(page).click();
    await settled(page);
    expect((await boxOf(container(page))).width).toBe(66);
    expect((await boxOf(gap(page))).width).toBe(64);
  });

  test("variant=inset frames the page, which moves when it closes", async ({ page, visit }) => {
    await visit("sidebar/Inset");
    const inset = page.locator("[data-slot=sidebar-inset]");
    await expect(inset).toHaveCSS("margin", "8px 8px 8px 0px");
    const wrapper = page.locator("[data-slot=sidebar-wrapper]");
    expect(await wrapper.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(
      await page.locator("[data-slot=sidebar-inner]").evaluate((element) => getComputedStyle(element).backgroundColor),
    );
    await trigger(page).click();
    await expect(inset).toHaveCSS("margin-left", "8px");
  });

  test("collapsible=none is a plain column on every screen", async ({ page, visit }) => {
    await visit("sidebar/Fixed");
    const column = page.locator("[data-slot=sidebar]");
    await expect(column).not.toHaveAttribute("data-state");
    await page.keyboard.press("Control+b");
    await page.setViewportSize(small);
    await expect(column).toBeVisible();
    expect((await boxOf(column)).width).toBe(256);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test("menu buttons say their size and whether they are active", async ({ page, visit }) => {
    await visit("sidebar/Basic");
    const design = page.getByRole("link", { name: "Design" });
    await expect(design).toHaveAttribute("data-slot", "sidebar-menu-button");
    await expect(design).toHaveAttribute("data-sidebar", "menu-button");
    await expect(design).toHaveAttribute("data-size", "default");
    await expect(design).toHaveAttribute("data-active");
    await expect(design).toHaveCSS("font-weight", "500");
    const travel = page.getByRole("button", { name: "Travel" });
    await expect(travel).toHaveAttribute("data-size", "lg");
    await expect(travel).not.toHaveAttribute("data-active");
    const lisbon = page.getByRole("link", { name: "Lisbon" });
    await expect(lisbon).toHaveAttribute("data-size", "md");
    await expect(lisbon).toHaveAttribute("data-active");
  });

  test("showOnHover shows the action for a pointer and for the focus", async ({ page, visit }) => {
    await visit("sidebar/Basic");
    const action = page.getByRole("button", { name: "Add trip" });
    await expect(action).toHaveCSS("opacity", "0");
    await page.getByRole("button", { name: "Travel" }).hover();
    await expect(action).toHaveCSS("opacity", "1");
    await page.mouse.move(900, 600);
    await expect(action).toHaveCSS("opacity", "0");
    await action.focus();
    await expect(action).toHaveCSS("opacity", "1");
  });

  test("skeletons are between 50 and 90 percent wide, not all the same", async ({ page, visit }) => {
    await visit("sidebar/Skeletons");
    const widths = await page.locator("[data-sidebar=menu-skeleton-text]").evaluateAll((all) => all.map((one) => parseFloat((one as HTMLElement).style.getPropertyValue("--skeleton-width"))));
    expect(widths).toHaveLength(3);
    for (const width of widths) {
      expect(width).toBeGreaterThanOrEqual(50);
      expect(width).toBeLessThan(90);
    }
    expect(new Set(widths).size).toBe(3);
    await expect(page.locator("[data-sidebar=menu-skeleton-icon]")).toHaveCount(1);
  });

  test("tooltip names a menu button only when the sidebar is closed to icons", async ({ page, visit }) => {
    await visit("sidebar/Tips");
    const design = page.getByRole("button", { name: "Design" });
    const tip = page.locator("[data-slot=tooltip-content]", { hasText: "About Design" });
    await expect(design).toHaveAttribute("data-slot", "sidebar-menu-button");
    await design.hover();
    await expect(design).toHaveAttribute("data-popup-open", "");
    await expect(tip).toBeHidden();
    await trigger(page).click();
    await settled(page);
    await design.hover();
    await expect(tip).toBeVisible();
    await settled(page);
    const [button, popup] = [(await design.boundingBox())!, (await tip.boundingBox())!];
    expect(popup.x).toBeGreaterThanOrEqual(button.x + button.width);
    expect(Math.abs(popup.y + popup.height / 2 - button.y - button.height / 2)).toBeLessThan(2);
  });

  test("tooltip takes the props of TooltipContent, and works with render", async ({ page, visit }) => {
    await visit("sidebar/Tips");
    await trigger(page).click();
    await settled(page);
    const travel = page.getByRole("link", { name: "Travel" });
    const tip = page.locator("[data-slot=tooltip-content]", { hasText: "About Travel" });
    await expect(travel).toHaveAttribute("data-active");
    await travel.hover();
    await expect(tip).toBeVisible();
    await expect(tip).toHaveClass(/text-lg/);
    await expect(tip.locator("b")).toHaveText("About Travel");
    await settled(page);
    const [link, popup] = [(await travel.boundingBox())!, (await tip.boundingBox())!];
    expect(popup.y).toBeGreaterThanOrEqual(link.y + link.height);
  });

  test("a button with a tooltip can open a menu, and both stand beside it", async ({ page, visit }) => {
    await visit("sidebar/Tips");
    await trigger(page).click();
    await settled(page);
    const team = page.getByRole("button", { name: "Team" });
    const tip = page.locator("[data-slot=tooltip-content]", { hasText: "About Team" });
    await team.hover();
    await expect(tip).toBeVisible();
    await settled(page);
    const at = (await team.boundingBox())!;
    expect(Math.abs((await tip.boundingBox())!.x - at.x - at.width)).toBeLessThan(12);
    await team.click();
    const menu = page.getByRole("menu");
    await expect(menu).toBeVisible();
    await expect(tip).toBeHidden();
    await settled(page);
    expect(Math.abs((await menu.boundingBox())!.x - at.x - at.width)).toBeLessThan(12);
  });

  test("tooltip stays away on a small screen", async ({ page, visit }) => {
    await visit("sidebar/Tips");
    await trigger(page).click();
    await page.setViewportSize(small);
    await trigger(page).click();
    await expect(sheet(page)).toBeVisible();
    const design = page.getByRole("button", { name: "Design" });
    await design.hover();
    await expect(design).toHaveAttribute("data-popup-open", "");
    await expect(page.locator("[data-slot=tooltip-content]", { hasText: "About Design" })).toBeHidden();
  });

  test("a group label can be the trigger of a collapsible", async ({ page, visit }) => {
    await visit("sidebar/Folding");
    const label = page.getByRole("button", { name: "Help" });
    await expect(label).toHaveAttribute("data-slot", "sidebar-group-label");
    await expect(label).toHaveAttribute("data-sidebar", "group-label");
    await expect(label).toHaveClass(/cn-sidebar-group-label.*text-sm/);
    await expect(page.getByText("Answers")).toBeHidden();
    await label.click();
    await expect(label).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText("Answers")).toBeVisible();
  });

  test("a provider that is not shown leaves the shortcut to others", async ({ page, visit }) => {
    await visit("sidebar/Hidden");
    const [first, second] = [page.locator("[data-slot=sidebar]").nth(0), page.locator("[data-slot=sidebar]").nth(1)];
    await page.keyboard.press("Control+b");
    await expect(second).toHaveAttribute("data-state", "collapsed");
    await expect(first).toHaveAttribute("data-state", "expanded");
    await page.setViewportSize(small);
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    await page.keyboard.press("Control+b");
    await expect(sheet(page)).toBeVisible();
    await expect(sheet(page).getByLabel("Search")).toBeVisible();
  });

  test("the inner of two providers has its own state", async ({ page, visit }) => {
    await visit("sidebar/Two");
    const [outer, inner] = [page.locator("[data-slot=sidebar]").nth(0), page.locator("[data-slot=sidebar]").nth(1)];
    await page.locator("[data-slot=sidebar-trigger]").nth(1).click();
    await expect(inner).toHaveAttribute("data-state", "collapsed");
    await expect(outer).toHaveAttribute("data-state", "expanded");
    await page.locator("[data-slot=sidebar-trigger]").nth(0).click();
    await expect(outer).toHaveAttribute("data-state", "collapsed");
    await expect(inner).toHaveAttribute("data-state", "collapsed");
    expect((await cookie(page, "inner"))?.value).toBe("false");
    expect((await cookie(page))?.value).toBe("false");
  });
});

test.describe("Sidebar controlled", () => {
  test("follows open and reports what is asked", async ({ page, visit, calls }) => {
    await visit("sidebar/Controlled");
    await page.getByRole("button", { name: "Close" }).click();
    await expect(root(page)).toHaveAttribute("data-state", "collapsed");
    expect(await calls("change")).toEqual([]);
    await trigger(page).click();
    await expect(root(page)).toHaveAttribute("data-state", "expanded");
    await expect(page.getByRole("button", { name: "Close" })).toBeVisible();
    await page.keyboard.press("Control+b");
    await expect(root(page)).toHaveAttribute("data-state", "collapsed");
    expect(await calls("change")).toEqual([[true], [false]]);
  });

  test("stays as it is when the page does not agree", async ({ page, visit, calls }) => {
    await visit("sidebar/Controlled");
    await page.getByRole("button", { name: "Lock" }).click();
    await trigger(page).click();
    await trigger(page).click();
    expect(await calls("change")).toEqual([[false], [false]]);
    await expect(root(page)).toHaveAttribute("data-state", "expanded");
  });

  test("does not take what is remembered", async ({ page, visit, baseURL }) => {
    await page.context().addCookies([{ name: "sidebar_state", value: "false", url: baseURL! }]);
    await visit("sidebar/Controlled");
    await expect(root(page)).toHaveAttribute("data-state", "expanded");
    await expect(page.getByRole("button", { name: "Close" })).toBeVisible();
  });

  test("event.preventDefault() in onOpenChange refuses the change, whoever asks", async ({ page, visit }) => {
    await visit("sidebar/Refuses");
    const inside = page.locator("[data-slot=sidebar-inset]");
    await trigger(page).click();
    await expect(inside.locator("p")).toHaveText("false click");
    await page.keyboard.press("Control+b");
    await expect(inside.locator("p")).toHaveText("false keydown");
    await inside.getByRole("button", { name: "Collapse" }).click();
    await expect(inside.locator("p")).toHaveText("false change");
    await expect(root(page)).toHaveAttribute("data-state", "expanded");
    await expect(inside.locator("output")).toHaveText("expanded hidden large");
    expect(await cookie(page)).toBeUndefined();
  });

  test("SidebarContext reads and changes the state from any component inside", async ({ page, visit, calls }) => {
    await visit("sidebar/Hook");
    const inside = page.locator("[data-slot=sidebar-inset]");
    await expect(inside.locator("output")).toHaveText("expanded hidden large");
    await inside.getByRole("button", { name: "Collapse" }).click();
    await expect(inside.locator("output")).toHaveText("collapsed hidden large");
    await expect(root(page)).toHaveAttribute("data-state", "collapsed");
    await inside.getByRole("button", { name: "Collapse" }).click();
    await inside.getByRole("button", { name: "Expand" }).click();
    await inside.getByRole("button", { name: "Custom" }).click();
    await inside.getByRole("button", { name: "Refused" }).click();
    await expect(inside.locator("output")).toHaveText("collapsed hidden large");
    expect(await calls("change")).toEqual([[false], [true], [false]]);
    await page.setViewportSize(small);
    await expect(inside.locator("output")).toHaveText("collapsed hidden small");
    await inside.getByRole("button", { name: "Show" }).click();
    await expect(sheet(page).locator("output")).toHaveText("collapsed shown small");
    await sheet(page).getByRole("button", { name: "Hide" }).click();
    await expect(sheet(page)).toHaveCount(0);
    await expect(inside.locator("output")).toHaveText("collapsed hidden small");
  });
});

test.describe("Sidebar memory", () => {
  test("writes a cookie for a week, for the whole site", async ({ page, visit }) => {
    await visit("sidebar/Basic");
    expect(await cookie(page)).toBeUndefined();
    await trigger(page).click();
    await expect.poll(async () => (await cookie(page))?.value).toBe("false");
    const { path, expires } = (await cookie(page))!;
    expect(path).toBe("/");
    expect(Math.abs(expires - Date.now() / 1000 - 604_800)).toBeLessThan(60);
    await trigger(page).click();
    await expect.poll(async () => (await cookie(page))?.value).toBe("true");
  });

  test("the next page starts as the visitor left it, whatever its default is", async ({ page, visit }) => {
    await visit("sidebar/Icons");
    await trigger(page).click();
    await expect(root(page)).toHaveAttribute("data-state", "collapsed");
    await visit("sidebar/Basic");
    await expect(root(page)).toHaveAttribute("data-state", "collapsed");
    await trigger(page).click();
    await expect(root(page)).toHaveAttribute("data-state", "expanded");
    await visit("sidebar/Closed");
    await expect(root(page)).toHaveAttribute("data-state", "expanded");
  });

  test("is in place before the first paint, without its script, and nothing moves", async ({ page, baseURL }) => {
    await page.context().addCookies([{ name: "sidebar_state", value: "false", url: baseURL! }]);
    await page.route("**/*.js", (route) => route.abort());
    await page.addInitScript(() => {
      const seen: string[] = [];
      Object.assign(globalThis, { seen });
      new PerformanceObserver((list) => seen.push(...list.getEntries().map((entry) => entry.entryType))).observe({ type: "layout-shift", buffered: true });
      const look = (): void => {
        const sidebar = document.querySelector<HTMLElement>("[data-slot=sidebar-container]");
        if (sidebar) seen.push(`${sidebar.getBoundingClientRect().width}`);
        if (seen.length < 20) requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    await page.goto("/sidebar/Icons/");
    await expect.poll(() => page.evaluate(() => (globalThis as unknown as { seen: string[] }).seen.length)).toBeGreaterThan(9);
    expect(new Set(await page.evaluate(() => (globalThis as unknown as { seen: string[] }).seen))).toEqual(new Set(["48"]));
  });

  test("remember={false} writes nothing and reads nothing", async ({ page, visit, baseURL }) => {
    await visit("sidebar/Forgetful");
    await trigger(page).click();
    await expect(root(page)).toHaveAttribute("data-state", "collapsed");
    expect(await cookie(page)).toBeUndefined();
    await page.context().addCookies([{ name: "sidebar_state", value: "false", url: baseURL! }]);
    await visit("sidebar/Forgetful");
    await expect(root(page)).toHaveAttribute("data-state", "expanded");
  });

  test("a name of its own keeps a sidebar apart", async ({ page, visit, baseURL }) => {
    await page.context().addCookies([{ name: "sidebar_state", value: "false", url: baseURL! }]);
    await visit("sidebar/Named");
    await expect(root(page)).toHaveAttribute("data-state", "expanded");
    await trigger(page).click();
    await expect.poll(async () => (await cookie(page, "second_sidebar"))?.value).toBe("false");
  });
});

test.describe("Sidebar on a small screen", () => {
  test.use({ viewport: small });

  test("is a dialog that the trigger opens, with the same content", async ({ page, visit }) => {
    await visit("sidebar/Basic");
    await expect(container(page)).toBeHidden();
    expect(await boxOf(page.locator("[data-slot=sidebar-inset]"))).toMatchObject({ x: 40, width: 310 });
    await trigger(page).click();
    await expect(sheet(page)).toBeVisible();
    await expect(sheet(page)).toHaveAccessibleDescription("Displays the mobile sidebar.");
    await expect(sheet(page)).toHaveAttribute("data-mobile", "true");
    await expect(sheet(page)).toBeFocused();
    await settled(page);
    expect(await boxOf(sheet(page))).toEqual({ x: 0, y: 0, width: 288, height: 800 });
    await expect(page.getByRole("link", { name: "Design", includeHidden: true })).toHaveCount(1);
    await expect(page.getByRole("link", { name: "Design" })).toBeVisible();
    await expect(root(page)).toHaveAttribute("data-state", "expanded");
    expect(await cookie(page)).toBeUndefined();
  });

  test("Escape closes it and gives the focus back", async ({ page, visit }) => {
    await visit("sidebar/Basic");
    await trigger(page).click();
    await page.keyboard.press("Tab");
    await expect(page.getByLabel("Search")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(sheet(page)).toHaveCount(0);
    await expect(container(page)).toBeHidden();
    await expect(trigger(page)).toBeFocused();
    await trigger(page).click();
    await expect(sheet(page)).toBeVisible();
  });

  test("a press beside it closes it, reaches nothing and gives the focus back", async ({ page, visit }) => {
    await visit("sidebar/Basic");
    await page.evaluate(() => document.querySelector("[data-slot=sidebar-inset]")!.addEventListener("click", () => document.body.setAttribute("data-reached", "")));
    await trigger(page).focus();
    await page.keyboard.press("Enter");
    await expect(sheet(page)).toBeVisible();
    await page.evaluate(() => document.body.removeAttribute("data-reached"));
    await page.mouse.click(350, 400);
    await expect(container(page)).toBeHidden();
    await expect(trigger(page)).toBeFocused();
    await expect(page.locator("body")).not.toHaveAttribute("data-reached");
  });

  test("the page behind is out of reach and does not scroll", async ({ page, visit }) => {
    await visit("sidebar/Basic");
    const behind = page.getByRole("button", { name: "Page" });
    await trigger(page).click();
    await expect(sheet(page)).toBeVisible();
    expect(await behind.evaluate((element) => (element.focus(), document.activeElement !== element))).toBe(true);
    await expect(page.locator("[data-slot=sidebar-inset]")).toHaveAttribute("inert");
    await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
    await page.keyboard.press("Control+b");
    await expect(container(page)).toBeHidden();
    await expect(behind).toBeVisible();
    await behind.click();
    await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
    await expect(page.locator("[inert]")).toHaveCount(0);
  });

  test("shows everything also when the large form is closed to icons", async ({ page, visit }) => {
    await visit("sidebar/IconsClosed");
    await expect(root(page)).toHaveAttribute("data-collapsible", "");
    await trigger(page).click();
    await expect(page.getByText("24")).toBeVisible();
    await settled(page);
    expect((await boxOf(sheet(page))).width).toBe(288);
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(sheet(page)).toHaveCount(0);
    await expect(root(page)).toHaveAttribute("data-collapsible", "icon");
    await expect(container(page)).toBeVisible();
    expect(await container(page).evaluate((element) => ["popover", "role", "tabindex", "data-modal", "data-mobile", "aria-label"].filter((name) => element.hasAttribute(name)))).toEqual([]);
    await expect(page.locator("[inert]")).toHaveCount(0);
    await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
  });

  test("side=right comes from the right", async ({ page, visit }) => {
    await visit("sidebar/Right");
    await trigger(page).click();
    await settled(page);
    const { x, width } = await boxOf(sheet(page));
    expect([x + width, width]).toEqual([await page.evaluate(() => document.body.getBoundingClientRect().right), 288]);
  });

  test("fills the height and has the width of --sidebar-width-mobile, whatever the class says", async ({ page, visit }) => {
    await visit("sidebar/Wide");
    await trigger(page).click();
    await settled(page);
    expect(await boxOf(sheet(page))).toEqual({ x: 0, y: 0, width: 240, height: 800 });
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(sheet(page)).toHaveCount(0);
    await settled(page);
    expect(await boxOf(container(page))).toEqual({ x: 0, y: 40, width: 320, height: 80 });
  });

  test("floating and inset have no frame there", async ({ page, visit }) => {
    await visit("sidebar/Floating");
    await trigger(page).click();
    await expect(sheet(page)).toHaveCSS("padding", "0px");
    await expect(page.locator("[data-slot=sidebar-inner]")).toHaveCSS("border-radius", "0px");
  });
});

test("in a right-to-left page it stands on its side and the icon of the trigger turns", async ({ page, visit }) => {
  await visit("sidebar/Rtl");
  expect((await boxOf(container(page))).x).toBe(1024);
  await expect(trigger(page).locator("svg")).toHaveCSS("rotate", "180deg");
  await trigger(page).click();
  await settled(page);
  expect(await boxOf(container(page))).toMatchObject({ x: 1232, width: 48 });
});
