import type { Locator, Page } from "@playwright/test";
import { expect, test } from "./support.ts";

const thumbs = (page: Page) => page.getByRole("slider");
const values = (page: Page) => thumbs(page).evaluateAll((inputs) => inputs.map((input) => Number(input.getAttribute("aria-valuenow"))));
const control = (page: Page, root = page.getByTestId("root")) => root.locator(".cn-slider");
const middles = (root: Locator) =>
  root.evaluate((element) => {
    const box = element.querySelector(".cn-slider")!.getBoundingClientRect();
    return [...element.querySelectorAll("[data-slot=slider-thumb]")].map((thumb) => {
      const { left, width } = thumb.getBoundingClientRect();
      return Math.round((left + width / 2 - box.left) * 100) / 100;
    });
  });

const mouse = async (page: Page) => {
  const box = (await control(page).boundingBox())!;
  const middle = box.y + box.height / 2;
  const to = (x: number) => page.mouse.move(box.x + x, middle);
  return {
    to,
    down: async (x: number, button: "left" | "right" = "left") => {
      await to(x);
      await page.mouse.down({ button });
    },
    up: () => page.mouse.up(),
  };
};

const touch = async (page: Page, id = 7) => {
  await control(page).evaluate((element) => {
    element.setPointerCapture = () => {};
  });
  const send = (type: string, x: number, y?: number, pointerId = id, buttons = 1) =>
    control(page).evaluate(
      (element, [name, left, top, pointer, pressed]) => {
        const box = element.getBoundingClientRect();
        element.dispatchEvent(
          new PointerEvent(name as string, {
            bubbles: true,
            cancelable: true,
            pointerType: "touch",
            pointerId: pointer as number,
            buttons: pressed as number,
            clientX: box.left + (left as number),
            clientY: top === null ? box.top + box.height / 2 : box.top + (top as number),
          }),
        );
      },
      [type, x, y ?? null, pointerId, buttons] as const,
    );
  return {
    start: (x: number, y?: number, pointer?: number) => send("pointerdown", x, y, pointer),
    move: (x: number, y?: number, pointer?: number) => send("pointermove", x, y, pointer),
    end: (x: number, y?: number, pointer?: number) => send("pointerup", x, y, pointer, 0),
  };
};

const input = (page: Page, value: string, at = 0) =>
  thumbs(page)
    .nth(at)
    .evaluate((element: HTMLInputElement, next) => {
      element.value = next;
      element.dispatchEvent(new Event("input", { bubbles: true }));
    }, value);

test.describe("Slider", () => {
  test("Base UI component API > forwards attributes, `style` and `class`", async ({ page, visit }) => {
    await visit("slider/Forwards");
    for (const id of ["root"]) {
      const part = page.getByTestId(id);
      await expect(part).toHaveAttribute("lang", "fr");
      await expect(part).toHaveAttribute("data-foobar", "given");
      await expect(part).toHaveAttribute("style", /color:\s*green/);
      await expect(part).toHaveClass(/(^| )test-class( |$)/);
    }
  });

  test("should not break when initial value is out of range", async ({ page, visit }) => {
    await visit("slider/HeldOutside");
    const finger = await touch(page);
    await finger.start(100);
    await finger.move(20);
    await finger.end(20);
    await expect(thumbs(page)).toHaveCount(2);
  });

  test("ARIA attributes > it has the correct aria attributes", async ({ page, visit }) => {
    await visit("slider/Labelled");
    await expect(page.getByRole("group")).toHaveAttribute("aria-labelledby", "labelId");
    await expect(thumbs(page)).toHaveJSProperty("tagName", "INPUT");
    await expect(thumbs(page)).toHaveAttribute("aria-valuenow", "30");
    await expect(thumbs(page)).toHaveAttribute("aria-orientation", "horizontal");
    await expect(thumbs(page)).toHaveAttribute("aria-labelledby", "labelId");
    await expect(thumbs(page)).toHaveAttribute("step", "1");
  });

  test("ARIA attributes > gives its label and description to the input", async ({ page, visit }) => {
    await visit("slider/Described");
    await expect(thumbs(page)).toHaveAttribute("aria-label", "Test");
    await expect(thumbs(page)).toHaveAttribute("aria-describedby", "note");
  });

  test("ARIA attributes > should update aria-valuenow", async ({ page, visit }) => {
    await visit("slider/Single");
    await thumbs(page).focus();
    await input(page, "51");
    await expect(thumbs(page)).toHaveAttribute("aria-valuenow", "51");
    await page.keyboard.press("ArrowRight");
    await expect(thumbs(page)).toHaveAttribute("aria-valuenow", "52");
  });

  test("ARIA attributes > should set default aria-valuetext on range slider thumbs", async ({ page, visit }) => {
    await visit("slider/Named2");
    await expect(thumbs(page).first()).toHaveAttribute("aria-valuetext", "44 start range");
    await expect(thumbs(page).last()).toHaveAttribute("aria-valuetext", "50 end range");
  });

  test("has one thumb at the minimum when no value is given", async ({ page, visit }) => {
    await visit("slider/Without");
    await expect(thumbs(page)).toHaveCount(1);
    expect(await values(page)).toEqual([10]);
  });

  test("rtl > should handle RTL", async ({ page, visit, calls }) => {
    await visit("slider/Rtl");
    expect(await middles(page.getByTestId("root"))).toEqual([70]);
    const finger = await touch(page);
    await finger.start(20);
    await finger.move(22);
    expect((await calls("change")).map(([value]) => value)).toEqual([80, 78]);
  });

  test("prop: disabled > should render data-disabled on all subcomponents", async ({ page, visit }) => {
    await visit("slider/Disabled");
    const root = page.getByTestId("root");
    for (const part of [root, control(page), root.locator("[data-slot=slider-track]"), root.locator("[data-slot=slider-range]"), root.locator("[data-slot=slider-thumb]")])
      await expect(part).toHaveAttribute("data-disabled");
    await expect(thumbs(page)).toBeDisabled();
  });

  test("prop: disabled > should not respond to drag events after becoming disabled", async ({ page, visit, calls }) => {
    await visit("slider/Disabling");
    const finger = await touch(page);
    await finger.start(21);
    expect(await values(page)).toEqual([21]);
    await expect(thumbs(page)).toBeFocused();
    await page.getByRole("button", { name: "Disable" }).evaluate((button: HTMLButtonElement) => button.click());
    await expect(thumbs(page)).toBeDisabled();
    await expect(thumbs(page)).not.toBeFocused();
    await finger.move(30);
    await finger.end(30);
    expect(await values(page)).toEqual([21]);
    expect(await calls("commit")).toEqual([]);
  });

  test("prop: disabled > should not respond to drag events if disabled", async ({ page, visit }) => {
    await visit("slider/Disabled");
    const finger = await touch(page);
    await finger.start(21);
    await finger.move(30);
    await finger.end(30);
    expect(await values(page)).toEqual([21]);
    const pointer = await mouse(page);
    await pointer.down(60);
    await pointer.to(80);
    await pointer.up();
    expect(await values(page)).toEqual([21]);
  });

  test("prop: orientation > sets the `aria-orientation` attribute", async ({ page, visit }) => {
    await visit("slider/VerticalPlain");
    await expect(thumbs(page).first()).toHaveAttribute("aria-orientation", "vertical");
  });

  test("prop: orientation > sets the data-orientation attribute", async ({ page, visit }) => {
    await visit("slider/Single");
    await expect(page.getByRole("group")).toHaveAttribute("data-orientation", "horizontal");
    await expect(control(page)).toHaveAttribute("data-orientation", "horizontal");
  });

  test("prop: orientation > does not set the orientation via appearance for WebKit browsers", async ({ page, visit }) => {
    await visit("slider/VerticalPlain");
    await expect(thumbs(page).first()).toHaveJSProperty("tagName", "INPUT");
    await expect(thumbs(page).first()).toHaveJSProperty("type", "range");
    expect(await thumbs(page).first().evaluate((element) => getComputedStyle(element).getPropertyValue("-webkit-appearance"))).not.toBe("slider-vertical");
  });

  test("prop: orientation > should report the right position", async ({ page, visit, calls }) => {
    await visit("slider/Vertical");
    const finger = await touch(page);
    await finger.start(0, 32);
    await finger.move(0, 35.2);
    expect((await calls("change")).map(([value]) => value)).toEqual([80, 78]);
  });

  test("prop: step > supports non-integer values", async ({ page, visit }) => {
    await visit("slider/Exacts");
    expect(await thumbs(page).evaluateAll((all) => all.map((element) => element.getAttribute("aria-valuenow")))).toEqual(["51.1", "5e-8", "1e-7"]);
  });

  test("prop: step > should round value to step precision", async ({ page, visit }) => {
    await visit("slider/Tenths");
    await expect(thumbs(page)).toHaveAttribute("aria-valuenow", "0.2");
    const finger = await touch(page);
    await finger.start(20);
    await finger.move(80);
    await expect(thumbs(page)).toHaveAttribute("aria-valuenow", "0.8");
    await finger.move(40);
    await expect(thumbs(page)).toHaveAttribute("aria-valuenow", "0.4");
  });

  for (const [title, name, from, to, first, last] of [
    ["", "Tiny", 20, 80, "2e-8", "8e-8"],
    [" and negative", "TinyNegative", 80, 20, "-2e-8", "-8e-8"],
  ] as const)
    test(`prop: step > should not fail to round value to step precision when step is very small${title}`, async ({ page, visit }) => {
      await visit(`slider/${name}`);
      await expect(thumbs(page)).toHaveAttribute("aria-valuenow", first);
      const finger = await touch(page);
      await finger.start(from);
      await finger.move(to);
      await expect(thumbs(page)).toHaveAttribute("aria-valuenow", last);
    });

  test("prop: max > sets the max attribute on the input", async ({ page, visit }) => {
    await visit("slider/Max");
    await expect(thumbs(page)).toHaveAttribute("max", "750");
  });

  test("prop: max > should not go more than the max", async ({ page, visit }) => {
    await visit("slider/Hundreds");
    await page.keyboard.press("Tab");
    await page.keyboard.press("ArrowRight");
    expect(await values(page)).toEqual([200]);
    await page.keyboard.press("ArrowRight");
    expect(await values(page)).toEqual([200]);
  });

  test("prop: max > should reach right edge value", async ({ page, visit }) => {
    await visit("slider/OddMax");
    expect(await values(page)).toEqual([90]);
    const finger = await touch(page);
    await finger.start(20);
    for (const [x, value] of [
      [100, 106],
      [200, 106],
      [50, 56],
      [-100, 6],
    ] as const) {
      await finger.move(x);
      expect(await values(page)).toEqual([value]);
    }
  });

  test("prop: min > sets the min attribute on the input", async ({ page, visit }) => {
    await visit("slider/Min");
    await expect(thumbs(page)).toHaveAttribute("min", "150");
  });

  test("prop: min > should use min as the step origin", async ({ page, visit }) => {
    await visit("slider/Min");
    await thumbs(page).focus();
    expect(await values(page)).toEqual([150]);
    await expect(thumbs(page)).toHaveValue("150");
  });

  test("prop: min > should not go less than the min", async ({ page, visit }) => {
    await visit("slider/NearMin");
    await page.keyboard.press("Tab");
    await page.keyboard.press("ArrowLeft");
    expect(await values(page)).toEqual([0]);
    await page.keyboard.press("ArrowLeft");
    expect(await values(page)).toEqual([0]);
  });

  test("prop: minStepsBetweenValues > should enforce a minimum difference between range slider values", async ({ page, visit, calls }) => {
    await visit("slider/MinSteps");
    const changes = async () => (await calls("change")).map(([value]) => value);
    await page.keyboard.press("Tab");
    await page.keyboard.press("ArrowUp");
    expect(await changes()).toEqual([[46, 50]]);
    await page.keyboard.press("ArrowUp");
    expect(await changes()).toHaveLength(1);
    await page.keyboard.press("Tab");
    await page.keyboard.press("ArrowUp");
    expect((await changes()).slice(1)).toEqual([[46, 52]]);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    expect((await changes()).slice(2)).toEqual([[46, 50]]);
  });

  test("prop: onValueCommitted > single value", async ({ page, visit, calls }) => {
    await visit("slider/Zero");
    const pointer = await mouse(page);
    await pointer.down(40);
    await pointer.up();
    expect(await calls("commit")).toEqual([[40, "pointerup"]]);
    await input(page, "23");
    expect(await calls("commit")).toEqual([
      [40, "pointerup"],
      [23, "input"],
    ]);
  });

  test("prop: onValueCommitted > array value", async ({ page, visit, calls }) => {
    await visit("slider/Pair");
    const pointer = await mouse(page);
    await pointer.down(20);
    await pointer.to(30);
    expect(await calls("commit")).toEqual([]);
    await pointer.up();
    expect(await calls("commit")).toEqual([[[10, 30], "pointerup"]]);
    await input(page, "23");
    expect((await calls("commit"))[1]).toEqual([[23, 30], "input"]);
  });

  test("prop: onValueCommitted > does not commit a canceled change", async ({ page, visit, calls }) => {
    await visit("slider/CancelAll");
    await thumbs(page).focus();
    await page.keyboard.press("ArrowRight");
    expect(await calls("change")).toHaveLength(1);
    expect(await calls("commit")).toEqual([]);
    expect(await values(page)).toEqual([50]);
    await input(page, "70");
    expect(await calls("commit")).toEqual([]);
    expect(await values(page)).toEqual([50]);
    await expect(thumbs(page)).toHaveValue("50");
  });

  for (const [title, name, all] of [
    ["the value", "Full", [100]],
    ["a range value", "Even", [50, 50]],
  ] as const)
    test(`prop: onValueCommitted > does not commit when keyboard interaction leaves ${title} unchanged`, async ({ page, visit, calls }) => {
      await visit(`slider/${name}`);
      await thumbs(page).first().focus();
      await page.keyboard.press("ArrowRight");
      expect(await calls("change")).toEqual([]);
      expect(await calls("commit")).toEqual([]);
      expect(await values(page)).toEqual(all);
    });

  test("prop: onValueCommitted > does not commit when thumb press leaves the value unchanged", async ({ page, visit, calls }) => {
    await visit("slider/Single");
    const pointer = await mouse(page);
    await pointer.down(50);
    await pointer.up();
    expect(await calls("change")).toEqual([]);
    expect(await calls("commit")).toEqual([]);
    expect(await values(page)).toEqual([50]);
  });

  test("prop: onValueCommitted > does not commit a canceled track press", async ({ page, visit, calls }) => {
    await visit("slider/CancelSecond");
    const pointer = await mouse(page);
    await pointer.down(40);
    await pointer.up();
    expect(await calls("commit")).toEqual([[40, "pointerup"]]);
    expect(await values(page)).toEqual([40]);
    await pointer.down(70);
    await pointer.up();
    expect(await calls("change")).toHaveLength(2);
    expect((await calls("change"))[1]![0]).toBe(70);
    expect(await calls("commit")).toHaveLength(1);
    expect(await values(page)).toEqual([40]);
  });

  test("prop: onValueCommitted > does not commit a canceled drag", async ({ page, visit, calls }) => {
    await visit("slider/CancelSecond");
    const pointer = await mouse(page);
    await pointer.down(40);
    await pointer.up();
    expect(await calls("commit")).toEqual([[40, "pointerup"]]);
    await pointer.down(40);
    await pointer.to(50);
    await pointer.up();
    expect(await calls("change")).toHaveLength(2);
    expect((await calls("change"))[1]!.slice(0, 2)).toEqual([50, "pointermove"]);
    expect(await calls("commit")).toHaveLength(1);
    expect(await values(page)).toEqual([40]);
  });

  for (const [title, name, all, committed] of [
    ["value", "CancelLater", [40], 40],
    ["range value", "CancelLaterRange", [40, 80], [40, 80]],
  ] as const)
    test(`prop: onValueCommitted > commits the last applied ${title} when a later move is canceled`, async ({ page, visit, calls }) => {
      await visit(`slider/${name}`);
      const pointer = await mouse(page);
      await pointer.down(20);
      await pointer.to(40);
      await pointer.to(60);
      await pointer.up();
      expect(await calls("change")).toHaveLength(2);
      expect(await calls("commit")).toEqual([[committed, "pointerup"]]);
      expect(await values(page)).toEqual(all);
    });

  test("events > should call handlers", async ({ page, visit, calls }) => {
    await visit("slider/HeldZero");
    const pointer = await mouse(page);
    await pointer.down(40);
    await pointer.up();
    expect((await calls("change")).map((call) => call.slice(0, 3))).toEqual([[40, "pointerdown", 0]]);
    expect(await calls("commit")).toEqual([[40, "pointerup"]]);
    await thumbs(page).focus();
    await input(page, "23");
    expect(await calls("change")).toHaveLength(2);
    expect((await calls("commit"))[1]).toEqual([23, "input"]);
    expect(await values(page)).toEqual([0]);
  });

  test("events > should support touch events", async ({ page, visit, calls }) => {
    await visit("slider/Close");
    const finger = await touch(page);
    for (const [from, to] of [
      [20, 21],
      [21, 22],
      [22, 22.1],
    ] as const) {
      await finger.start(from);
      await finger.move(to);
      await finger.end(to);
    }
    expect((await calls("change")).map(([value]) => value)).toEqual([
      [21, 30],
      [22, 30],
    ]);
  });

  test("events > should only listen to changes from the same touchpoint", async ({ page, visit, calls }) => {
    await visit("slider/HeldZero");
    const finger = await touch(page, 1);
    await finger.start(0);
    await finger.start(40, undefined, 2);
    expect(await calls("change")).toEqual([]);
    await finger.move(1);
    expect(await calls("change")).toHaveLength(1);
    expect(await calls("commit")).toEqual([]);
    await finger.move(41, undefined, 2);
    await finger.end(41, undefined, 2);
    expect(await calls("change")).toHaveLength(1);
    expect(await calls("commit")).toEqual([]);
    await finger.end(2);
    expect(await calls("change")).toHaveLength(1);
    expect(await calls("commit")).toEqual([[1, "pointerup"]]);
  });

  test("events > does not call onValueCommitted on outside taps after a touch interaction", async ({ page, visit, calls }) => {
    await visit("slider/Zero");
    const finger = await touch(page);
    await finger.start(5);
    await finger.move(10);
    await finger.end(20);
    expect(await calls("commit")).toHaveLength(1);
    await finger.end(80);
    await page.mouse.click(300, 300);
    expect(await calls("commit")).toHaveLength(1);
  });

  test("events > should hedge against a dropped mouseup event", async ({ page, visit, calls }) => {
    await visit("slider/HeldZero");
    const finger = await touch(page);
    await finger.start(1);
    await finger.move(10);
    expect((await calls("change")).map(([value]) => value)).toEqual([1, 10]);
    await control(page).evaluate((element) => {
      const { left, top } = element.getBoundingClientRect();
      for (const x of [11, 12]) element.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, pointerId: 7, buttons: 0, clientX: left + x, clientY: top }));
    });
    expect(await calls("change")).toHaveLength(2);
  });

  test("events > should focus the slider when touching", async ({ page, visit }) => {
    await visit("slider/Forty");
    await (await touch(page)).start(0);
    await expect(thumbs(page)).toBeFocused();
  });

  test("events > should focus the slider when dragging", async ({ page, visit }) => {
    await visit("slider/ThirtyByTen");
    const pointer = await mouse(page);
    await pointer.down(30);
    await expect(thumbs(page)).toBeFocused();
    await pointer.to(60);
    await pointer.up();
    await expect(thumbs(page)).toBeFocused();
    expect(await values(page)).toEqual([60]);
  });

  test("events > should not override the event.target on mouse and touch events", async ({ page, visit, calls }) => {
    await visit("slider/Heard");
    const targets = await control(page).evaluate((element) => {
      const seen: boolean[] = [];
      for (const type of ["mousedown", "touchstart"]) {
        document.addEventListener(type, (event) => seen.push(event.target === element), { once: true });
        element.dispatchEvent(new Event(type, { bubbles: true, cancelable: true }));
      }
      return seen;
    });
    expect(targets).toEqual([true, true]);
    for (const type of ["mousedown", "touchstart"]) {
      expect(await calls(type)).toHaveLength(1);
      expect((await calls(type))[0]![0]).toMatch(/^cn-slider /);
    }
    expect(await calls("change")).toEqual([]);
  });

  test("dragging state > should not apply data-dragging for click modality", async ({ page, visit }) => {
    await visit("slider/Ninety");
    const finger = await touch(page);
    await finger.start(20);
    await finger.move(21);
    await expect(page.getByTestId("root")).not.toHaveAttribute("data-dragging");
    await finger.end(21);
  });

  test("dragging state > should apply data-dragging for dragging modality", async ({ page, visit }) => {
    await visit("slider/Ninety");
    const finger = await touch(page);
    const root = page.getByTestId("root");
    await finger.start(20);
    await finger.move(200);
    await finger.move(200);
    await expect(root).not.toHaveAttribute("data-dragging");
    await finger.move(200);
    await expect(root).toHaveAttribute("data-dragging");
    await finger.end(0);
    await expect(root).not.toHaveAttribute("data-dragging");
  });

  test("prop: onValueChange > is called when clicking on the control", async ({ page, visit, calls }) => {
    await visit("slider/Single");
    await (await mouse(page)).down(31);
    expect(await calls("change")).toEqual([[31, "pointerdown", 0]]);
  });

  test("prop: onValueChange > is not called when clicking on the thumb", async ({ page, visit, calls }) => {
    await visit("slider/Single");
    await (await mouse(page)).down(51);
    expect(await calls("change")).toEqual([]);
  });

  test("prop: onValueChange > should not react to right clicks", async ({ page, visit, calls }) => {
    await visit("slider/Single");
    await (await mouse(page)).down(31, "right");
    expect(await calls("change")).toEqual([]);
  });

  test("prop: onValueChange > provides the change reason for input events", async ({ page, visit, calls }) => {
    await visit("slider/Twenty");
    await input(page, "35");
    expect(await calls("change")).toEqual([[35, "input", 0]]);
  });

  test("prop: onValueChange > provides the change reason for keyboard interactions", async ({ page, visit, calls }) => {
    await visit("slider/Forty");
    await thumbs(page).focus();
    await page.keyboard.press("ArrowRight");
    expect(await calls("change")).toEqual([[41, "keydown", 0]]);
  });

  test("prop: onValueChange > shows :focus-visible after keyboard interaction following a pointer press", async ({ page, visit }) => {
    await visit("slider/Forty");
    await (await mouse(page)).down(40);
    await expect(thumbs(page)).toBeFocused();
    const visible = () => thumbs(page).evaluate((element) => element.matches(":focus-visible"));
    expect(await visible()).toBe(false);
    await page.keyboard.press("ArrowRight");
    expect(await visible()).toBe(true);
  });

  test("prop: onValueChange > drags the intended thumb when 3 thumbs are present", async ({ page, visit, calls }) => {
    await visit("slider/Three");
    const pointer = await mouse(page);
    await pointer.down(60);
    await pointer.to(80);
    expect((await calls("change")).at(-1)).toEqual([[10, 40, 80], "pointermove", 2]);
  });

  test("prop: onValueChange > should fire only when the value changes", async ({ page, visit, calls }) => {
    await visit("slider/Single");
    const pointer = await mouse(page);
    await pointer.down(21);
    await pointer.to(22);
    await pointer.to(22);
    expect((await calls("change")).map(([value]) => value)).toEqual([21, 22]);
  });

  test("prop: onValueChange > is called even if the range did not change", async ({ page, visit, calls }) => {
    await visit("slider/HeldUnsorted");
    await (await touch(page)).start(41);
    expect((await calls("change")).map(([value]) => value)).toEqual([[1, 2]]);
  });

  test('prop: onValueChange > the event\'s target has the "name" and "value"', async ({ page, visit, calls }) => {
    await visit("slider/HeldThree");
    await thumbs(page).focus();
    await input(page, "4");
    expect(await calls("change")).toEqual([[4, "input", 0, "held"]]);
  });

  test("prop: onValueChange > onValueCommitted is called with the same value as the latest onValueChange when pointerUp occurs at a different location than onValueChange", async ({ page, visit, calls }) => {
    await visit("slider/Single");
    const finger = await touch(page);
    await finger.start(10);
    await finger.move(15);
    await finger.end(20);
    expect((await calls("change")).map(([value]) => value)).toEqual([10, 15]);
    expect(await calls("commit")).toEqual([[15, "pointerup"]]);
  });

  for (const direction of ["ltr", "rtl"] as const)
    for (const orientation of ["horizontal", "vertical"] as const) {
      const [back, ahead] = direction === "ltr" ? ["ArrowLeft", "ArrowRight"] : ["ArrowRight", "ArrowLeft"];
      const keys = `keyboard interactions > ${direction} > orientation: ${orientation}`;
      const press = async (page: Page, calls: (name: string) => Promise<unknown[][]>, label: string, key: string, value: number) => {
        await page.getByRole("button", { name: `before ${label}`, exact: true }).focus();
        await page.keyboard.press("Tab");
        const slider = page.getByRole("slider", { name: label, exact: true });
        await expect(slider).toBeFocused();
        await page.keyboard.press(key);
        expect(await calls("change")).toEqual([[value, "keydown", 0]]);
        await expect(slider).toHaveAttribute("aria-valuenow", String(value));
      };
      const one = (title: string, label: string, key: string, value: number) =>
        test(`${keys} > ${title}`, async ({ page, visit, calls }) => {
          await visit(`slider/Keys_${direction}_${orientation}`);
          await press(page, calls, label, key, value);
        });

      for (const key of [back, "ArrowDown"]) {
        one(`key: ${key} decrements the value`, "plain", key, 19);
        one(`key: ${key} decrements the value by largeStep when Shift is pressed`, "large", `Shift+${key}`, 10);
        one(`key: ${key} stops at min when decrementing while Shift is pressed`, "low", `Shift+${key}`, 15);
      }
      for (const key of [ahead, "ArrowUp"]) {
        one(`key: ${key} increments the value`, "plain", key, 21);
        one(`key: ${key} rounds fractional values to the configured step`, "tenths", key, 0.3);
        one(`key: ${key} increments the value by largeStep when Shift is pressed`, "large", `Shift+${key}`, 30);
        one(`key: ${key} stops at max when incrementing while Shift is pressed`, "high", `Shift+${key}`, 21);
      }
      one("key: End > sets value to max in a single value slider", "end", "End", 77);
      one("key: Home > sets value to min in a single value slider", "home", "Home", 17);
      one("key: PageUp > increments the value by largeStep", "page", "PageUp", 25);
      one("key: PageUp > preserves largeStep increments when step uses a different grid", "grid", "PageUp", 25);
      one("key: PageUp > does not exceed max", "page-high", "PageUp", 21);
      one("key: PageDown > decrements the value by largeStep", "page", "PageDown", 15);
      one("key: PageDown > does not go below min", "page-low", "PageDown", 17);

      for (const [key, label, order, results] of [
        ["End", "range-end", [0, 1], [[50, 50], [50, 77]]],
        ["Home", "range-home", [1, 0], [[20, 20], [7, 20]]],
      ] as const)
        test(`${keys} > key: ${key} > sets value to the ${key === "End" ? "maximum" : "minimum"} possible value in a range slider`, async ({ page, visit, calls }) => {
          await visit(`slider/Keys_${direction}_${orientation}`);
          const pair = page.getByRole("slider", { name: label, exact: true });
          await page.getByRole("button", { name: `before ${label}`, exact: true }).focus();
          await page.keyboard.press("Tab");
          if (order[0] === 1) await page.keyboard.press("Tab");
          await expect(pair.nth(order[0])).toBeFocused();
          await page.keyboard.press(key);
          await page.keyboard.press(key);
          expect((await calls("change")).map(([value]) => value)).toEqual([results[0]]);
          await page.keyboard.press(order[0] === 1 ? "Shift+Tab" : "Tab");
          await expect(pair.nth(order[1])).toBeFocused();
          await page.keyboard.press(key);
          expect((await calls("change")).map(([value]) => value)).toEqual(results);
        });
    }

  test("keyboard interactions > keypresses should correct invalid values", async ({ page, visit }) => {
    await visit("slider/Correcting");
    await expect(thumbs(page)).toHaveAttribute("aria-valuenow", "5.4698");
    await page.keyboard.press("Tab");
    await expect(thumbs(page)).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(thumbs(page)).toHaveAttribute("aria-valuenow", "6");
  });

  const money = (value: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);
  const german = (value: number) => new Intl.NumberFormat("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
  for (const [title, name, texts] of [
    ["prop: format > formats the value", "Money", [money(50)]],
    ["prop: format > formats range values", "MoneyRange", [`${money(50)} start range`, `${money(75)} end range`]],
    ["prop: locale > sets the locale when formatting a single value", "German", [german(70.51)]],
    ["prop: locale > sets the locale when formatting a range value", "GermanRange", [`${german(24.8)} start range`, `${german(70.51)} end range`]],
  ] as const)
    test(title, async ({ page, visit }) => {
      await visit(`slider/${name}`);
      expect(await thumbs(page).evaluateAll((all) => all.map((element) => element.getAttribute("aria-valuetext")))).toEqual(texts);
    });

  test("events > focus and blur > single thumb", async ({ page, visit }) => {
    await visit("slider/Single");
    await page.keyboard.press("Tab");
    await expect(thumbs(page)).toBeFocused();
    await expect(thumbs(page)).toHaveAttribute("type", "range");
    await thumbs(page).blur();
    await expect(thumbs(page)).not.toBeFocused();
  });

  test("events > focus and blur > multiple thumbs", async ({ page, visit, calls }) => {
    await visit("slider/Focused");
    await page.keyboard.press("Tab");
    await expect(thumbs(page).first()).toBeFocused();
    expect(await calls("focus")).toEqual([["50"]]);
    await page.keyboard.press("Tab");
    await expect(thumbs(page).last()).toBeFocused();
    expect(await calls("blur")).toEqual([["50"]]);
    expect(await calls("focus")).toEqual([["50"], ["70"]]);
    await thumbs(page).last().blur();
    expect(await calls("blur")).toEqual([["50"], ["70"]]);
  });

  test("events > focus and blur > does not emit extra blur and focus events when restoring focus-visible", async ({ page, visit, calls }) => {
    await visit("slider/Focused");
    await (await mouse(page)).down(50);
    await expect(thumbs(page).first()).toBeFocused();
    expect(await calls("focus")).toHaveLength(1);
    expect(await calls("blur")).toEqual([]);
    await page.keyboard.press("ArrowRight");
    expect(await values(page)).toEqual([51, 70]);
    expect(await calls("focus")).toHaveLength(1);
    expect(await calls("blur")).toEqual([]);
  });

  test("events > change > handles change events", async ({ page, visit, calls }) => {
    await visit("slider/Single");
    expect(await values(page)).toEqual([50]);
    await input(page, "51");
    expect(await calls("change")).toHaveLength(1);
    expect(await values(page)).toEqual([51]);
  });

  test("events > change > does not change the value beyond min and max", async ({ page, visit, calls }) => {
    await visit("slider/Bounded");
    expect(await values(page)).toEqual([50]);
    for (const [value, kept, count] of [
      ["30", 40, 1],
      ["30", 40, 1],
      ["70", 60, 2],
      ["70", 60, 2],
    ] as const) {
      await input(page, value);
      expect(await values(page)).toEqual([kept]);
      expect(await calls("change")).toHaveLength(count);
    }
  });

  test("events > change > handles non-integer values", async ({ page, visit }) => {
    await visit("slider/Exact");
    await expect(thumbs(page)).toHaveAttribute("aria-valuenow", "50");
    await expect(thumbs(page)).toHaveAttribute("step", "1e-8");
    for (const [value, now] of [
      ["51.1", "51.1"],
      ["0.00000005", "5e-8"],
      ["1e-7", "1e-7"],
    ] as const) {
      await input(page, value);
      await expect(thumbs(page)).toHaveAttribute("aria-valuenow", now);
    }
  });

  test("prop: tabIndex > does not apply tabIndex to the thumb element by default", async ({ page, visit }) => {
    await visit("slider/Single");
    await expect(page.locator("[data-slot=slider-thumb]")).not.toHaveAttribute("tabindex");
    await expect(thumbs(page)).toHaveJSProperty("tabIndex", 0);
  });

  test("stacking order > the thumb used last stays on top", async ({ page, visit }) => {
    await visit("slider/Even");
    const order = () => page.locator("[data-slot=slider-thumb]").evaluateAll((all) => all.map((element) => (element as HTMLElement).style.zIndex));
    expect(await order()).toEqual(["", ""]);
    await page.keyboard.press("Tab");
    await expect(thumbs(page).first()).toBeFocused();
    expect(await order()).toEqual(["1", ""]);
    await page.keyboard.press("Tab");
    expect(await order()).toEqual(["", "1"]);
    await thumbs(page).last().blur();
    expect(await order()).toEqual(["", "1"]);
  });

  test("prop: thumbAlignment > keeps the thumbs inside the control, also after it was hidden", async ({ page, visit }) => {
    await visit("slider/Hidden");
    await page.getByRole("button", { name: "show" }).click();
    const places = await page.getByTestId("root").evaluateAll((roots) =>
      roots.map((root) => {
        const box = root.getBoundingClientRect();
        return [...root.querySelectorAll("[data-slot=slider-thumb]")].map((thumb) => {
          const { left, width } = thumb.getBoundingClientRect();
          return [Math.round((left - box.left) * 100) / 100, width];
        });
      }),
    );
    expect(places).toEqual([[[26.4, 12]], [[26.4, 12], [61.6, 12]]]);
  });

  test("prop: thumbAlignment > a drag to the edge reaches the ends", async ({ page, visit }) => {
    await visit("slider/Edge");
    const pointer = await mouse(page);
    await pointer.down(6);
    expect(await values(page)).toEqual([0]);
    await pointer.to(94);
    expect(await values(page)).toEqual([100]);
    await pointer.to(50);
    expect(await values(page)).toEqual([50]);
    await pointer.up();
  });

  test("positioning styles > positions the thumb when dragged > single thumb", async ({ page, visit }) => {
    await visit("slider/Zero");
    const root = page.getByTestId("root");
    const finger = await touch(page);
    await finger.start(2);
    for (let round = 0; round < 3; round += 1) await finger.move(19.9);
    expect(await middles(root)).toEqual([20]);
    await finger.end(0);
    expect(await middles(root)).toEqual([20]);
  });

  test("positioning styles > positions the thumb when dragged > multiple thumbs", async ({ page, visit }) => {
    await visit("slider/Push");
    const root = page.getByTestId("root");
    const finger = await touch(page);
    await finger.start(40);
    for (let round = 0; round < 3; round += 1) await finger.move(69.9);
    expect(await middles(root)).toEqual([20, 70]);
    await finger.end(0);
    expect(await middles(root)).toEqual([20, 70]);
  });

  for (const [title, name, moves, expected] of [
    ['prevents thumbs from passing each other when set to "none"', "None", [60], [40, 40]],
    ['pushes adjacent thumbs forward when set to "push"', "Push", [65], [65, 65]],
    ['allows thumbs to swap when set to "swap"', "Swap", [70], [40, 70]],
    ["maintains minimum steps between values when swapping", "SwapSteps", [50, 55, 80], [30, 50, 80]],
  ] as const)
    test(`positioning styles > positions the thumb when dragged > prop: thumbCollisionBehavior > ${title}`, async ({ page, visit }) => {
      await visit(`slider/${name}`);
      const finger = await touch(page);
      await finger.start(20);
      for (const x of moves) await finger.move(x);
      await finger.end(moves.at(-1)!);
      expect(await values(page)).toEqual(expected);
    });

  test("positioning styles > positions the thumb when the controlled value changes externally > single thumb", async ({ page, visit }) => {
    await visit("slider/Moved");
    expect(await middles(page.getByTestId("one"))).toEqual([20]);
    await page.getByRole("button", { name: "middle" }).click();
    expect(await middles(page.getByTestId("one"))).toEqual([55]);
  });

  test("positioning styles > positions the thumb when the controlled value changes externally > multiple thumbs", async ({ page, visit }) => {
    await visit("slider/Moved");
    expect(await middles(page.getByTestId("two"))).toEqual([20, 50]);
    await page.getByRole("button", { name: "pair" }).click();
    expect(await middles(page.getByTestId("two"))).toEqual([33, 72]);
  });

  test("positioning styles > thumb should not go out of bounds when the controlled value goes out of bounds", async ({ page, visit }) => {
    await visit("slider/Moved");
    await page.getByRole("button", { name: "max" }).click();
    expect(await middles(page.getByTestId("one"))).toEqual([100]);
    await page.getByRole("button", { name: "min" }).click();
    expect(await middles(page.getByTestId("one"))).toEqual([0]);
  });

  test("Form > form submission > should include the slider value", async ({ page, visit, calls }) => {
    await visit("slider/InForm");
    await page.getByRole("button", { name: "Submit" }).click();
    expect(await calls("submit")).toEqual([[["50"], "submit"]]);
  });

  test("Form > form submission > should include range slider value", async ({ page, visit, calls }) => {
    await visit("slider/InFormRange");
    await page.getByRole("button", { name: "Submit" }).click();
    expect(await calls("submit")).toEqual([[["25", "75"], "submit"]]);
  });

  test("Form > form submission > submits to an external form when `form` is provided", async ({ page, visit, calls }) => {
    await visit("slider/ExternalForm");
    await page.getByRole("button", { name: "Submit" }).click();
    expect(await calls("submit")).toEqual([[["50"], "submit"]]);
  });

  test("overlapping thumbs > a press moves the upper thumb", async ({ page, visit }) => {
    await visit("slider/Overlapping");
    const pointer = await mouse(page);
    await pointer.down(25);
    await pointer.to(100);
    await pointer.up();
    expect(await values(page)).toEqual([25, 100]);
  });

  test("overlapping thumbs > at the maximum a press moves the lower thumb", async ({ page, visit }) => {
    await visit("slider/BothMax");
    const pointer = await mouse(page);
    await pointer.down(100);
    await pointer.to(50);
    await pointer.up();
    expect(await values(page)).toEqual([50, 100]);
  });

  test("inset thumbs > the edges reach the ends and a drag from the middle of the thumb is exact", async ({ page, visit }) => {
    await visit("slider/Edge");
    expect(await values(page)).toEqual([30]);
    const pointer = await mouse(page);
    await pointer.down(1);
    await pointer.up();
    expect(await values(page)).toEqual([0]);
    await pointer.down(99);
    await pointer.up();
    expect(await values(page)).toEqual([100]);
    await pointer.down(94);
    await pointer.to(76.4);
    await pointer.up();
    expect(await values(page)).toEqual([80]);
  });

  test("prop: onValueChange > should handle keyboard changes inside a shadow root", async ({ page, visit, calls }) => {
    await visit("slider/Shadow");
    await page.getByTestId("root").evaluate((root) => {
      const host = document.createElement("div");
      document.body.append(host);
      host.attachShadow({ mode: "open" }).append(root);
      root.querySelector("input")!.focus();
    });
    await page.keyboard.press("ArrowRight");
    expect((await calls("change")).map((call) => call.slice(0, 3))).toEqual([[4, "keydown", 0]]);
  });

  test("a reset brings the first value back", async ({ page, visit }) => {
    await visit("slider/InForm");
    await thumbs(page).press("End");
    expect(await values(page)).toEqual([100]);
    await page.getByRole("button", { name: "Reset" }).click();
    await expect(thumbs(page)).toHaveAttribute("aria-valuenow", "50");
    expect(await middles(page.getByTestId("root"))).toEqual([50]);
  });
});

test.describe("Slider before its script", () => {
  for (const [title, name, places] of [
    ["single thumb", "Edge", [32.4]],
    ["multiple thumbs", "ThirtyForty", [30, 40]],
  ] as const)
    test(`server-side rendering > ${title}`, async ({ page }) => {
      await page.route("**/*.js", (route) => route.abort());
      await page.goto(`/slider/${name}/`);
      expect(await middles(page.getByTestId("root"))).toEqual(places);
      await expect(page.getByTestId("root").locator("script")).toHaveCount(0);
    });
});

test.describe("Slider without script", () => {
  test.use({ javaScriptEnabled: false });

  test("server-side rendering > places the thumbs in the HTML and shows native inputs", async ({ page }) => {
    await page.goto("/slider/Range/");
    const inputs = page.getByRole("slider");
    await expect(inputs).toHaveCount(2);
    await expect(inputs.first()).toHaveValue("20");
    await expect(inputs.last()).toHaveValue("80");
    await expect(inputs.first()).toHaveCSS("opacity", "1");
    await inputs.first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(inputs.first()).toHaveValue("21");
  });
});
