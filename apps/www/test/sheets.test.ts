import { expect, type Page, test } from "@playwright/test";

type Styles = Record<string, string[]>;

const shell = ["badge", "button", "command", "dialog", "input-group", "kbd", "menu", "select", "separator", "spinner", "tabs"];
const hero = ["badge", "button"];
const tools = ["button", "dialog", "tabs"];
const toast = ["button", "toast"];

const kinds: Record<string, { pages: string[]; whole: string[]; parts: Styles }> = {
  docs: { pages: ["/docs/", "/docs/components/dialog/", "/docs/changelog/"], whole: ["nova"], parts: { luma: hero, rhea: toast, vega: tools } },
  tools: { pages: ["/colors/", "/create/", "/typeset/", "/404.html"], whole: ["nova"], parts: { luma: hero, rhea: toast, vega: tools } },
  directions: { pages: ["/examples/rtl/", "/view/vega/sidebar-demo/", "/view/vega/sidebar-rtl/"], whole: ["nova"], parts: { luma: hero, rhea: toast, vega: tools } },
  examples: { pages: ["/examples/authentication/", "/examples/dashboard/", "/examples/playground/", "/examples/tasks/", "/charts/area/", "/charts/tooltip/"], whole: ["vega"], parts: { luma: hero, nova: shell, rhea: toast } },
  blocks: { pages: ["/blocks/", "/blocks/login/", "/view/vega/login-01/"], whole: ["vega"], parts: { luma: hero, nova: shell, rhea: toast } },
  sera: { pages: ["/sera/"], whole: ["sera"], parts: { luma: hero, nova: shell, rhea: toast } },
  home: { pages: ["/"], whole: ["rhea"], parts: { luma: hero, nova: shell } },
  previews: { pages: ["/preview/accordion-example/", "/preview/typeset/article/"], whole: ["luma", "nova", "rhea", "vega"], parts: {} },
};

const read = (css: string): Styles => {
  const styles: Record<string, Set<string>> = {};
  for (const [, name, style] of css.matchAll(/[.:](cn-[\w-]+):where\(\.style-(\w+) \*\)/g)) (styles[style!] ??= new Set()).add(name!);
  return Object.fromEntries(Object.entries(styles).map(([style, names]) => [style, [...names].sort()]));
};

const sheets = (html: string): string[] => [...html.matchAll(/<link rel="stylesheet" href="(\/_stato\/[^"]+)">/g)].map(([, href]) => href!);

const linked = async (page: Page, path: string): Promise<Styles> => {
  const html = await (await page.request.get(path)).text();
  const found = sheets(html);
  expect(found.length).toBeGreaterThan(0);
  return read((await Promise.all(found.map(async (href) => (await page.request.get(href)).text()))).join("\n"));
};

const everything = async (page: Page): Promise<Styles> => {
  const { sera } = await linked(page, "/sera/");
  return { ...(await linked(page, "/preview/accordion-example/")), sera: sera! };
};

const missing = (page: Page, all: Styles, held: Styles) =>
  page.evaluate(
    ([all, held]) =>
      Object.entries(all).flatMap(([style, names]) => {
        const lost = new Set(names);
        for (const name of held[style] ?? []) lost.delete(name);
        return [...document.querySelectorAll(`.style-${style} *`)].flatMap(({ classList }) => [...classList].map((name) => name.slice(name.lastIndexOf(":") + 1)).filter((name) => lost.has(name)).map((name) => `${style} ${name}`));
      }),
    [all, held] as const,
  );

for (const [kind, { pages, whole, parts }] of Object.entries(kinds)) {
  test(`${kind}: the stylesheet holds ${whole.join(", ")} and no more of another style than its place needs`, async ({ page }) => {
    const all = await everything(page);
    for (const path of pages) {
      const held = await linked(page, path);
      const wanted = Object.fromEntries(
        Object.entries(all).flatMap(([style, names]) => {
          if (whole.includes(style)) return [[style, names]];
          const part = names.filter((name) => parts[style]?.some((family) => name === `cn-${family}` || name.startsWith(`cn-${family}-`)));
          return part.length ? [[style, part]] : [];
        }),
      );
      expect(held, path).toEqual(wanted);
    }
  });
}

test("the rules that every style needs come in one file, which all pages share, and so do pages of one style", async ({ page }) => {
  const own = async (path: string) => sheets(await (await page.request.get(path)).text()).filter((href) => !/\/(sonner|palette)-/.test(href));
  const all = await Promise.all(Object.values(kinds).flatMap(({ pages }) => pages.map(own)));
  expect(new Set(all.map(([first]) => first)).size).toBe(1);
  expect(all.map((files) => files.length)).toEqual(all.map(() => 2));
  expect(read(await (await page.request.get(all[0]![0]!)).text())).toEqual({});
  const [dashboard, tasks, login, colors, demo] = await Promise.all(["/examples/dashboard/", "/examples/tasks/", "/view/vega/login-01/", "/colors/", "/view/vega/sidebar-demo/"].map(own));
  expect([tasks, login]).toEqual([dashboard, dashboard]);
  expect(demo).toEqual(colors);
});

test("no page has an element whose style is not in its stylesheet", async ({ page }) => {
  test.setTimeout(90_000);
  const all = await everything(page);
  await page.goto("/404.html");
  const paths = [...(await (await page.request.get("/sitemap.xml")).text()).matchAll(/<loc>[^<]*?:\/\/[^/<]+([^<]*)<\/loc>/g)].map(([, path]) => path!);
  const every = [...new Set([...paths, ...Object.values(kinds).flatMap(({ pages }) => pages)])].filter((path) => !path.startsWith("/preview/"));
  expect(every.length).toBeGreaterThan(120);
  const known = new Map<string, Promise<Styles>>();
  const lost: string[] = [];
  for (const path of every) {
    const html = await (await page.request.get(path)).text();
    const key = sheets(html).join();
    if (!known.has(key)) known.set(key, linked(page, path));
    const held = await known.get(key)!;
    const found = await page.evaluate(
      ({ html, all, held }) => {
        const root = new DOMParser().parseFromString(html, "text/html");
        for (let one = root.querySelector("template"); one; one = root.querySelector("template")) one.replaceWith(one.content);
        return Object.entries(all).flatMap(([style, names]) => {
          const gone = new Set(names);
          for (const name of held[style] ?? []) gone.delete(name);
          return [...root.querySelectorAll(`.style-${style} *`)].flatMap(({ classList }) => [...classList].map((name) => name.slice(name.lastIndexOf(":") + 1)).filter((name) => gone.has(name)).map((name) => `${style} ${name}`));
        });
      },
      { html, all, held },
    );
    lost.push(...new Set(found.map((name) => `${path} ${name}`)));
  }
  expect(lost).toEqual([]);
});

for (const path of ["/", "/sera/", "/examples/dashboard/", "/examples/authentication/", "/blocks/", "/charts/area/"]) {
  test(`${path}: what opens in the frame of the page has its style`, async ({ page }) => {
    const [all, held] = [await everything(page), await linked(page, path)];
    await page.goto(path);
    await page.keyboard.press("ControlOrMeta+k");
    const search = page.getByRole("dialog").getByRole("combobox");
    await expect(search).toBeVisible();
    await search.fill("button");
    await expect(page.getByRole("option").first()).toBeVisible();
    expect(await missing(page, all, held)).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(search).toBeHidden();
    if (path.startsWith("/examples/")) {
      await page.locator(".style-nova [data-slot=select-trigger]").click();
      await expect(page.getByRole("option").first()).toBeVisible();
      expect(await missing(page, all, held)).toEqual([]);
      await page.keyboard.press("Escape");
      await page.getByRole("button", { name: /Copy Code/ }).locator("visible=true").click();
      await expect(page.getByRole("dialog")).toBeVisible();
      expect(await missing(page, all, held)).toEqual([]);
      await page.keyboard.press("Escape");
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    expect(await missing(page, all, held)).toEqual([]);
  });
}

test("a page never shows without its styles, on the way to another kind of page and back", async ({ page }) => {
  await page.addInitScript(() => {
    const look = () => {
      const body = document.body;
      if (body?.childElementCount) {
        const plain = getComputedStyle(body).position !== "relative" || getComputedStyle(body).textRendering.toLowerCase() !== "optimizelegibility";
        if (plain) (window as unknown as { bare: number }).bare++;
      }
      requestAnimationFrame(look);
    };
    (window as unknown as { bare: number }).bare = 0;
    requestAnimationFrame(look);
  });
  await page.route(/\/_stato\/.*\.css$/, async (route) => {
    await new Promise((done) => setTimeout(done, 300));
    await route.continue();
  });
  const settle = async (path: string) => {
    await page.waitForURL(`**${path}`);
    await page.waitForLoadState("load");
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    expect(await page.evaluate(() => (window as unknown as { bare: number }).bare), path).toBe(0);
  };
  await page.goto("/docs/");
  await settle("/docs/");
  await page.locator("header").getByRole("link", { name: "Blocks" }).click();
  await settle("/blocks/");
  await page.goBack();
  await settle("/docs/");
  await page.goForward();
  await settle("/blocks/");
});

test("the designer has every style before it switches, so that a switch loads nothing", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("create-welcome", "seen"));
  await page.goto("/create/", { waitUntil: "load" });
  const frame = page.frames().find((one) => new URL(one.url()).pathname.startsWith("/preview/"))!;
  await frame.waitForLoadState("load");
  const looks = await frame.evaluate(() => {
    const found = new Set<string>();
    const walk = (rules: CSSRuleList) => {
      for (const rule of rules) {
        const style = rule instanceof CSSStyleRule && /\.cn-button:where\(\.style-(\w+) \*\)/.exec(rule.selectorText)?.[1];
        if (style) found.add(style);
        if ("cssRules" in rule) walk(rule.cssRules as CSSRuleList);
      }
    };
    for (const sheet of document.styleSheets) walk(sheet.cssRules);
    return [...found].sort();
  });
  expect(looks).toEqual(["luma", "lyra", "maia", "mira", "nova", "rhea", "sera", "vega"]);
  const loaded: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "stylesheet") loaded.push(request.url());
  });
  await page.getByRole("button", { name: /^Style/ }).click();
  for (const look of looks) {
    await page.getByRole("menuitemradio", { name: look, exact: false }).hover();
    await expect(frame.locator("html")).toHaveClass(new RegExp(`\\bstyle-${look}\\b`));
  }
  expect(loaded).toEqual([]);
});
