import { expect, type Page, test } from "@playwright/test";

const nav = (page: Page) => page.locator("aside nav[aria-label=Documentation]");
const far = (page: Page) => nav(page).evaluate((box) => [...box.children].filter((group) => !group.firstElementChild!.checkVisibility({ contentVisibilityAuto: true })).length);

test("the navigation skips far groups, and its length stays the same on the way through", async ({ page }) => {
  await page.goto("/docs/components/dialog/");
  await expect.poll(() => far(page)).toBeGreaterThan(0);
  await expect.poll(() => nav(page).evaluate((box) => box.scrollTop)).toBeGreaterThan(0);
  const lengths = await nav(page).evaluate(async (box) => {
    const frame = () => new Promise(requestAnimationFrame);
    const seen = new Set([box.scrollHeight]);
    for (let top = 0; top < box.scrollHeight; top += 200) {
      box.scrollTop = top;
      await frame();
      await frame();
      seen.add(box.scrollHeight);
      if (Math.abs(box.scrollTop - Math.min(top, box.scrollHeight - box.clientHeight)) > 1) seen.add(-top);
    }
    for (const group of box.children as HTMLCollectionOf<HTMLElement>) group.style.contentVisibility = "visible";
    seen.add(box.scrollHeight);
    return [...seen];
  });
  expect(lengths).toHaveLength(1);
});

test("Tab goes through every link of the navigation in order and shows the greater part of it", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "WebKit goes from button to button and leaves links out");
  await page.goto("/docs/components/dialog/");
  const links = nav(page).getByRole("link");
  const all = await links.evaluateAll((list) => list.map((link) => link.getAttribute("href")));
  expect(all.length).toBeGreaterThan(90);
  await links.first().focus();
  const reached = [];
  for (const _ of all) {
    reached.push(
      await page.evaluate(async () => {
        for (let frame = 0; frame < 2; frame++) await new Promise(requestAnimationFrame);
        const link = document.activeElement!;
        const [box, own] = [link.closest("nav")!.getBoundingClientRect(), link.getBoundingClientRect()];
        return Math.min(own.bottom, box.bottom) - Math.max(own.top, box.top) > own.height / 2 ? link.getAttribute("href") : `${link.getAttribute("href")} is out of view`;
      }),
    );
    await page.keyboard.press("Tab");
  }
  expect(reached).toEqual(all);
});

test("groups that are skipped are still in the accessibility tree", async ({ page }) => {
  await page.goto("/docs/components/dialog/");
  await expect.poll(() => far(page)).toBeGreaterThan(0);
  const before = await nav(page).ariaSnapshot();
  const titles = await nav(page).locator("p").allTextContents();
  expect(titles.length).toBeGreaterThan(3);
  for (const title of titles) expect(before).toContain(title);
  await nav(page).evaluate((box) => {
    for (const group of box.children as HTMLCollectionOf<HTMLElement>) group.style.contentVisibility = "visible";
  });
  expect(await nav(page).ariaSnapshot()).toBe(before);
});

test("the browser finds an entry of a skipped group and scrolls to it", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "only Chromium lets a page ask for a text by its address");
  await page.goto("/docs/components/dialog/");
  await expect.poll(() => far(page)).toBeGreaterThan(0);
  const [name, href] = await nav(page).evaluate((box) => {
    const links = [...box.querySelectorAll("a")];
    const first = (each: Element) => links.find(({ textContent }) => textContent!.includes(each.textContent!.trim())) === each;
    const link = links.filter((each) => !each.checkVisibility({ contentVisibilityAuto: true }) && first(each)).at(-1)!;
    return [link.textContent!.trim(), link.getAttribute("href")!];
  });
  await page.goto("about:blank");
  await page.goto(`/docs/components/dialog/#:~:text=${encodeURIComponent(name).replaceAll("-", "%2D")}`);
  await expect(nav(page).locator(`a[href="${href}"]`)).toBeInViewport();
});

test("the navigation starts at the current entry and does not move after that", async ({ browser }) => {
  for (let visit = 0; visit < 5; visit++) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    await page.addInitScript(() => {
      const seen = new Set<number>();
      Object.assign(window, { seen });
      addEventListener("scroll", ({ target }) => target instanceof HTMLElement && target.matches("aside nav") && seen.add(target.scrollTop), true);
    });
    await page.goto("/docs/components/dialog/");
    await page.waitForTimeout(400);
    const tops = await page.evaluate(() => [...(window as unknown as { seen: Set<number> }).seen]);
    expect(tops).toHaveLength(1);
    expect(tops[0]! % 1).toBe(0);
    await page.close();
  }
});
