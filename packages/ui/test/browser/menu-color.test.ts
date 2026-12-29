import { expect, test } from "./support.ts";

const popups = ["dropdown-menu-content", "dropdown-menu-sub-content", "context-menu-content", "context-menu-sub-content", "menubar-content", "menubar-sub-content", "select-content", "combobox-content"];

for (const [name, dark, translucent] of [
  ["Unset", false, false],
  ["Default", false, false],
  ["Inverted", true, false],
  ["Translucent", false, true],
  ["InvertedTranslucent", true, true],
] as const)
  test(`every popup of a menu takes the colour: ${name}`, async ({ page, visit }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await visit(`menu-color/${name}`);
    const seen = await page.evaluate(
      (slots) =>
        slots.map((slot) => {
          const all = [...document.querySelectorAll(`[data-slot="${slot}"]`)];
          const { animationName } = getComputedStyle(all[0]!);
          const { backdropFilter } = getComputedStyle(all[0]!, "::before");
          return { slot, count: all.length, dark: all[0]!.classList.contains("dark"), still: animationName === "none", blurred: backdropFilter.includes("blur(") };
        }),
      popups,
    );
    expect(seen).toEqual(popups.map((slot) => ({ slot, count: 1, dark, still: translucent, blurred: translucent })));
  });
