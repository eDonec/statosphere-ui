import { test } from "node:test";
import { expect } from "@playwright/test";
import { getStyleForModifiers } from "./day-picker";

const none = { disabled: false, hidden: false, outside: false, range_end: false, range_middle: false, range_start: false, selected: false, focusable: false, focused: false, today: false };

test("applies modifier styles to the base style", () => {
  expect(getStyleForModifiers({ ...none, selected: true }, {}, { selected: "background-color: blue; color: white" })).toBe("background-color: blue; color: white");
});

test("ignores modifiers that are not active", () => {
  expect(getStyleForModifiers({ ...none, disabled: true }, {}, { disabled: "opacity: 0.5", selected: "color: red" })).toBe("opacity: 0.5");
});

test("combines multiple active modifier styles", () => {
  expect(getStyleForModifiers({ ...none, selected: true, highlighted: true }, {}, { selected: "background-color: blue", highlighted: "border-color: yellow" })).toBe("background-color: blue; border-color: yellow");
});

test("applies the most recent modifier style when there are conflicts", () => {
  expect(getStyleForModifiers({ ...none, selected: true, highlighted: true }, {}, { highlighted: "background-color: yellow; color: green", selected: "background-color: blue; color: red" })).toBe(
    "background-color: blue; color: red; background-color: yellow; color: green",
  );
});
