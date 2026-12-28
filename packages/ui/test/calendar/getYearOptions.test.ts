import { test } from "node:test";
import { expect } from "@playwright/test";
import { day, defaultDateLib, getYearOptions } from "./day-picker";

test("return undefined if navStart or navEnd are not set", () => {
  expect(getYearOptions(undefined, day(2022, 11, 31), {}, defaultDateLib)).toBeUndefined();
  expect(getYearOptions(day(2022, 0, 1), undefined, {}, defaultDateLib)).toBeUndefined();
});

test("return correct dropdown options", () => {
  expect(getYearOptions(day(2022, 0, 1), day(2024, 11, 31), {}, defaultDateLib)).toEqual([
    { value: 2022, label: "2022", disabled: false },
    { value: 2023, label: "2023", disabled: false },
    { value: 2024, label: "2024", disabled: false },
  ]);
});
