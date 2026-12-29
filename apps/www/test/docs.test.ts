import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 1400, height: 900 } });

test("Copy Page puts the Markdown of the page on the clipboard", async ({ page, context, request }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/docs/components/alert/");
  await page.getByRole("button", { name: "Copy Page" }).click();
  const markdown = await (await request.get("/docs/components/alert.md")).text();
  expect(markdown).toContain("## Usage");
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText().then((text) => text.replaceAll("\r\n", "\n")))).toBe(markdown);
});

test("the menu opens the Markdown and hands the address to the assistants", async ({ page, request }) => {
  await page.goto("/docs/cli/");
  await page.getByRole("button", { name: "Open this page in" }).click();
  const file = await page.getByRole("link", { name: "View as Markdown" }).getAttribute("href");
  expect(file).toBe("/docs/cli.md");
  expect((await request.get(file ?? "")).ok()).toBe(true);
  expect(new URL((await page.getByRole("link", { name: "Open in Claude" }).getAttribute("href")) ?? "").searchParams.get("q")).toContain("/docs/cli/");
});

test("every link of llms.txt and every picture is there", async ({ request }) => {
  const list = await (await request.get("/llms.txt")).text();
  const files = [...list.matchAll(/\]\((https?:\/\/[^/]+)(\/[^)]+)\)/g)].map(([, , path]) => path ?? "");
  expect(files.length).toBeGreaterThan(80);
  for (const file of files) {
    expect((await request.get(file)).status(), file).toBe(200);
    const picture = await request.get(`/og${file.replace(/\.md$/, ".png")}`);
    expect((await picture.body()).subarray(1, 4).toString(), file).toBe("PNG");
  }
});

test("a page names its picture and its Markdown", async ({ page }) => {
  for (const [address, path] of [["/docs/", "/docs"], ["/docs/changelog/", "/docs/changelog"], ["/docs/components/button/", "/docs/components/button"]] as const) {
    await page.goto(address);
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", new RegExp(`/og${path}\\.png$`));
    await expect(page.locator('link[type="text/markdown"]')).toHaveAttribute("href", `${path}.md`);
  }
});

test("the old Markdown address leads to the new one", async ({ request }) => {
  expect(await (await request.get("/llm/cli/")).text()).toContain('content="0;url=/docs/cli.md"');
});

test("the contents follow the scroll", async ({ page }) => {
  await page.goto("/docs/components/field/");
  const current = page.getByRole("navigation", { name: "On this page" }).locator("[data-active]");
  await page.locator("#usage").evaluate((heading) => scrollTo(0, heading.getBoundingClientRect().top + scrollY - 100));
  await expect(current).toHaveAttribute("href", "#usage");
});

test("the way of installing is kept for the next page", async ({ page }) => {
  await page.goto("/docs/components/button/");
  await page.getByRole("tab", { name: "Manual" }).click();
  await expect(page.locator('[data-installation-panel="manual"]').first()).toBeVisible();
  await page.goto("/docs/components/card/");
  await expect(page.locator('[data-installation-panel="manual"]').first()).toBeVisible();
  await expect(page.locator('[data-installation-panel="cli"]').first()).toBeHidden();
});

test("the sidebar shows where the page is", async ({ page }) => {
  await page.goto("/docs/components/toggle/");
  await expect(page.locator("[data-slot=sidebar-menu-button][aria-current=page], [aria-current=page]").first()).toBeInViewport();
});

test("the sidebar shows where the page is when the styles come late", async ({ page }) => {
  const links: string[] = [];
  await page.route("**/docs/components/toggle/", async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, href: string) => (links.push(href), ""));
    await route.fulfill({ response, body });
  });
  await page.goto("/docs/components/toggle/");
  expect(links.length).toBeGreaterThan(0);
  await page.evaluate((all) => document.head.append(...all.map((href) => Object.assign(document.createElement("link"), { rel: "stylesheet", href }))), links);
  await expect(page.locator("[data-slot=sidebar-menu-button][aria-current=page]").first()).toBeInViewport();
});

test("a page can be read without script", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1400, height: 900 }, ...(baseURL ? { baseURL } : {}) });
  const page = await context.newPage();
  await page.goto("/docs/components/calendar/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Calendar");
  await expect(page.locator("pre").first()).toBeVisible();
  await page.goto("/docs/components/badge/");
  const code = page.locator("[data-slot=code]").first();
  await expect(code.locator("[data-code-open]")).toBeHidden();
  for (const line of await code.locator("[data-line]").all()) await expect(line).toBeInViewport();
  const link = code.locator("noscript a", { hasText: "View the whole code" });
  await expect(link).toBeVisible();
  const text = await (await page.request.get(new URL((await link.getAttribute("href"))!, page.url()).href)).text();
  expect(text).toMatch(/export default function BadgeDemo[\s\S]*?\n}\n```/);
  await context.close();
});

test("the examples of Toast and of Sonner show their toasts", async ({ page }) => {
  for (const [name, text] of [["toast", "Event created"], ["sonner", "Event has been created"]] as const) {
    await page.goto(`/docs/components/${name}/`);
    await page.locator(`[data-preview="${name}-demo"]`).getByRole("button", { name: "Show Toast" }).click();
    await expect(page.locator("[data-slot=toasters]").getByText(text, { exact: true })).toBeVisible();
  }
});
