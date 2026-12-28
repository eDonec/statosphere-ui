import { test } from "node:test";
import { expect } from "@playwright/test";
import { getFormatters } from "./day-picker";

const month = { month: "long" } as const;
const short = { month: "short" } as const;
const year = { year: "2-digit" } as const;
const wide = { year: "numeric" } as const;

test("returns no formatters when custom formatters are not provided", () => {
  expect(getFormatters(undefined)).toEqual({});
});

test("keeps custom formatters", () => {
  expect(getFormatters({ formatMonthDropdown: month, formatWeekNumber: "W{}" })).toEqual({ formatMonthDropdown: month, formatWeekNumber: "W{}" });
});

test("assigns `formatMonthCaption` to `formatCaption` if `formatCaption` is not defined", () => {
  expect(getFormatters({ formatMonthCaption: month }).formatCaption).toBe(month);
});

test("does not overwrite `formatCaption` if already defined", () => {
  expect(getFormatters({ formatMonthCaption: month, formatCaption: short }).formatCaption).toBe(short);
});

test("assigns `formatYearCaption` to `formatYearDropdown` if `formatYearDropdown` is not defined", () => {
  expect(getFormatters({ formatYearCaption: year }).formatYearDropdown).toBe(year);
});

test("does not overwrite `formatYearDropdown` if already defined", () => {
  expect(getFormatters({ formatYearCaption: year, formatYearDropdown: wide }).formatYearDropdown).toBe(wide);
});
