import type { Page } from "@playwright/test";
import { expect, test } from "./support.ts";

const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

const images = async (page: Page, answer: "loads" | "fails" | "waits") => {
  let release = () => {};
  const gate = new Promise<void>((done) => (release = done));
  const asked: string[] = [];
  await page.route("**/images/**", async (route) => {
    asked.push(new URL(route.request().url()).pathname);
    if (answer === "waits") await gate;
    await route.fulfill(
      answer === "fails"
        ? { contentType: "image/png", body: "broken" }
        : { contentType: "image/png", body: png, headers: { "access-control-allow-origin": "*" } },
    );
  });
  return { release, asked };
};

const statuses = async (calls: (name: string) => Promise<unknown[][]>) => (await calls("status")).map(([status]) => status);

test.describe("AvatarFallback", () => {
  test("is gone when the image has loaded", async ({ page, visit }) => {
    await images(page, "loads");
    await visit("avatar/Plain");
    await expect(page.getByTestId("fallback")).toBeHidden();
    await expect(page.getByTestId("image")).toBeVisible();
  });

  test("shows when the image fails to load", async ({ page, visit }) => {
    await images(page, "fails");
    await visit("avatar/Plain");
    await expect(page.getByTestId("image")).toBeHidden();
    await expect(page.getByText("JD")).toBeVisible();
  });

  test("shows when there is no source", async ({ page, visit }) => {
    await visit("avatar/WithoutSource");
    await expect(page.getByTestId("image")).toBeHidden();
    await expect(page.getByText("JD")).toBeVisible();
  });

  test("shows when a loaded image is removed", async ({ page, visit }) => {
    await images(page, "loads");
    await visit("avatar/Removed");
    await expect(page.getByTestId("fallback")).toBeHidden();
    await expect(page.getByTestId("image")).toBeVisible();
    await page.getByRole("button", { name: "Hide image" }).click();
    await expect(page.getByTestId("fallback")).toBeVisible();
    await expect(page.getByTestId("image")).toHaveCount(0);
  });

  test("shows and the image does not while it loads", async ({ page, visit }) => {
    const { release, asked } = await images(page, "waits");
    await visit("avatar/Changing");
    await expect(page.getByTestId("image")).toBeHidden();
    await expect(page.getByTestId("fallback")).toBeVisible();
    await page.getByRole("button", { name: "Show image" }).click();
    await expect.poll(() => asked).toEqual(["/images/avatar.png"]);
    await expect(page.getByTestId("image")).toBeHidden();
    await expect(page.getByRole("img")).toHaveCount(0);
    await expect(page.getByTestId("fallback")).toBeVisible();
    release();
    await expect(page.getByTestId("image")).toBeVisible();
  });

  test("shows one of image and fallback at a time when the image comes", async ({ page, visit }) => {
    await images(page, "loads");
    await visit("avatar/Changing");
    await expect(page.getByTestId("fallback")).toBeVisible();
    await page.evaluate(() => {
      const seen: string[] = [];
      (globalThis as { seen?: string[] }).seen = seen;
      const look = () => {
        const shown = (name: string) => document.querySelector(`[data-testid=${name}]`)!.checkVisibility({ visibilityProperty: true });
        seen.push(`${shown("image")} ${shown("fallback")}`);
        requestAnimationFrame(look);
      };
      look();
    });
    await page.getByRole("button", { name: "Show image" }).click();
    await expect(page.getByTestId("image")).toBeVisible();
    await expect(page.getByTestId("fallback")).toBeHidden();
    const seen = () => page.evaluate(() => (globalThis as unknown as { seen: string[] }).seen);
    await expect.poll(async () => (await seen()).at(-1)).toBe("true false");
    expect([...new Set(await seen())]).toEqual(["false true", "true false"]);
  });

  test("shows when its delay has passed", async ({ page }) => {
    await page.goto("/avatar/Delayed/", { waitUntil: "domcontentloaded" });
    const fallback = page.getByTestId("fallback");
    const start = Date.now();
    await expect(fallback).toBeHidden({ timeout: 1 });
    await expect(fallback).toBeVisible();
    expect(Date.now() - start).toBeGreaterThan(500);
  });

  test("shows at once when its delay is taken away, and stays when it comes back", async ({ page, visit }) => {
    await visit("avatar/ChangingDelay");
    await expect(page.getByTestId("fallback")).toBeHidden();
    await page.getByRole("button", { name: "Remove" }).click();
    await expect(page.getByTestId("fallback")).toBeVisible();
    await page.getByRole("button", { name: "Restore" }).click();
    await expect(page.getByTestId("fallback")).toHaveAttribute("data-delay", "60000");
    await expect(page.getByTestId("fallback")).toBeVisible();
  });

  test("stays when it is given a delay", async ({ page, visit }) => {
    await visit("avatar/AddedDelay");
    await expect(page.getByTestId("fallback")).toBeVisible();
    await page.getByRole("button", { name: "Add" }).click();
    await expect(page.getByTestId("fallback")).toHaveAttribute("data-delay", "60000");
    await expect(page.getByTestId("fallback")).toBeVisible();
  });
});

test.describe("AvatarImage", () => {
  test("has the attributes of an image", async ({ page, visit }) => {
    await images(page, "loads");
    await visit("avatar/Native");
    const image = page.getByTestId("image");
    await expect(image).toHaveAttribute("crossorigin", "anonymous");
    await expect(image).toHaveAttribute("referrerpolicy", "no-referrer");
    await expect(image).toHaveAttribute("sizes", "48px");
    await expect(image).toHaveAttribute("srcset", "/images/avatar.png 1x, /images/avatar@2x.png 2x");
  });

  test("loads the source that fits, and no other", async ({ page, visit }) => {
    const { asked } = await images(page, "loads");
    await visit("avatar/Native");
    await expect(page.getByTestId("image")).toBeVisible();
    const sharp = await page.evaluate(() => devicePixelRatio > 1);
    expect(asked).toEqual([sharp ? "/images/avatar@2x.png" : "/images/avatar.png"]);
  });

  test("shows a cached drawing that has no size of its own", async ({ page, visit }) => {
    await page.route("**/images/**", (route) =>
      route.fulfill({ contentType: "image/svg+xml", body: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 0 0"><rect width="9" height="9"/></svg>' }),
    );
    await visit("avatar/Plain");
    await page.reload();
    await expect(page.getByTestId("image")).toHaveAttribute("data-status", "loaded");
    await expect(page.getByTestId("fallback")).toBeHidden();
  });

  test("shows with srcset alone", async ({ page, visit }) => {
    await images(page, "loads");
    await visit("avatar/SourceSetOnly");
    await expect(page.getByTestId("image")).toBeVisible();
    await expect(page.getByTestId("image")).toHaveAttribute("srcset", "/images/avatar.png 1x");
    await expect(page.getByText("JD")).toBeHidden();
  });

  test("tells that it loads and has loaded", async ({ page, visit, calls }) => {
    const { release } = await images(page, "waits");
    await visit("avatar/Changing");
    await page.getByRole("button", { name: "Show image" }).click();
    await expect.poll(async () => (await statuses(calls)).at(-1)).toBe("loading");
    release();
    await expect.poll(async () => (await statuses(calls)).slice(-2)).toEqual(["loading", "loaded"]);
  });

  test("tells that it loads and has failed", async ({ page, visit, calls }) => {
    const { release } = await images(page, "fails");
    await visit("avatar/Changing");
    await page.getByRole("button", { name: "Show image" }).click();
    release();
    await expect.poll(async () => (await statuses(calls)).slice(-2)).toEqual(["loading", "error"]);
  });

  test("tells the state it finds at the start", async ({ page, visit, calls }) => {
    await images(page, "fails");
    await visit("avatar/Loading");
    await expect.poll(async () => (await statuses(calls)).at(-1)).toBe("error");
    expect(await statuses(calls)).not.toContain("idle");
  });

  test("fades in when it has loaded", async ({ page, visit, calls }) => {
    await images(page, "loads");
    await visit("avatar/Changing");
    await expect(page.getByTestId("image")).toBeHidden();
    await page.getByRole("button", { name: "Show image" }).click();
    await expect.poll(async () => (await calls("transitioned")).length).toBeGreaterThan(0);
    await expect(page.getByTestId("image")).toHaveCSS("opacity", "1");
    await expect(page.getByTestId("image")).toBeVisible();
  });

  test("animates out when its source is taken away, and is then gone", async ({ page, visit, calls }) => {
    await images(page, "loads");
    await visit("avatar/Leaving");
    await expect(page.getByTestId("image")).toBeVisible();
    expect(await calls("animated")).toEqual([]);
    await page.getByRole("button", { name: "Hide image" }).click();
    await expect.poll(async () => (await calls("animated")).length).toBe(1);
    await expect(page.getByTestId("image")).toBeHidden();
  });

  test("goes when its source is taken away", async ({ page, visit }) => {
    await images(page, "loads");
    await visit("avatar/Changing");
    await page.getByRole("button", { name: "Show image" }).click();
    await expect(page.getByTestId("image")).toBeVisible();
    await page.getByRole("button", { name: "Hide image" }).click();
    await expect(page.getByTestId("image")).toHaveAttribute("data-status", "error");
    await expect(page.getByTestId("image")).toBeHidden();
    await expect(page.getByTestId("fallback")).toBeVisible();
  });

  test("shows the fallback again while another image loads", async ({ page, visit }) => {
    await images(page, "loads");
    await visit("avatar/Changing");
    await page.getByRole("button", { name: "Show image" }).click();
    await expect(page.getByTestId("image")).toBeVisible();
    await page.unroute("**/images/**");
    const { release } = await images(page, "waits");
    await page.getByRole("button", { name: "Other image" }).click();
    await expect(page.getByTestId("fallback")).toBeVisible();
    await expect(page.getByTestId("image")).toBeHidden();
    release();
    await expect(page.getByTestId("image")).toBeVisible();
  });

  test("a cached image shows with the first paint and the fallback does not flash", async ({ page, visit }) => {
    await images(page, "loads");
    await visit("avatar/Plain");
    await expect(page.getByTestId("fallback")).toBeHidden();
    await page.reload();
    await page.waitForFunction(() => document.querySelector("[data-testid=image]")?.hasAttribute("data-status"));
    await expect(page.getByTestId("image")).toHaveAttribute("data-status", "loaded", { timeout: 1 });
    await expect(page.getByTestId("fallback")).toBeHidden({ timeout: 1 });
    await expect(page.getByRole("img")).toHaveAttribute("src", "/images/avatar.png");
  });
});

test.describe("Avatar", () => {
  test("follows its image on the element of render", async ({ page, visit }) => {
    await images(page, "loads");
    await visit("avatar/Rendered");
    const root = page.getByRole("link");
    await expect(root).toHaveAttribute("data-slot", "avatar");
    await expect(root).toHaveAttribute("href", "#jane");
    await expect(root.getByTestId("image")).toHaveAttribute("data-status", "loaded");
    await expect(root.getByTestId("fallback")).toBeHidden();
  });

  test("shows the fallback on the element of render when the image fails", async ({ page, visit }) => {
    await images(page, "fails");
    await visit("avatar/Rendered");
    await expect(page.getByTestId("image")).toHaveAttribute("data-status", "error");
    await expect(page.getByText("JD")).toBeVisible();
  });
});
