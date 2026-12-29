import { expect, test } from "./support.ts";

test("a page is ready without the late component below the screen, and with the one on it", async ({ page, visit, calls }) => {
  await visit("late/Below");
  const button = (name: string) => page.getByRole("button", { name });
  expect(await button("First").getAttribute("data-enhanced")).toBe("");
  expect(await button("Late").getAttribute("data-enhanced")).toBe("");
  expect(await button("Below").getAttribute("data-enhanced")).toBeNull();
  await button("Below").scrollIntoViewIfNeeded();
  await expect(button("Below")).toHaveAttribute("data-enhanced", "");
  await button("Below").click();
  expect(await calls("press")).toEqual([["Below"]]);
});
