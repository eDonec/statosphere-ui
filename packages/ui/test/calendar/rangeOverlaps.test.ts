import { test } from "node:test";
import { expect } from "@playwright/test";
import { day, defaultDateLib, rangeOverlaps } from "./day-picker";

const sunday = day(2024, 8, 1);
const monday = day(2024, 8, 2);
const tuesday = day(2024, 8, 3);
const thursday = day(2024, 8, 5);
const saturday = day(2024, 8, 7);
const nextWeekSunday = day(2024, 8, 8);

const leftRange = { from: monday, to: saturday };

test('should return true when matching the "from" date', () => {
  const rightRange = { from: sunday, to: monday };
  const result = rangeOverlaps(leftRange, rightRange, defaultDateLib);
  expect(result).toBe(true);
});

test('should return true when matching the "to" date', () => {
  const rightRange = { from: saturday, to: nextWeekSunday };
  const result = rangeOverlaps(leftRange, rightRange, defaultDateLib);
  expect(result).toBe(true);
});

test("should return true when left date range contains right date range", () => {
  const rightRange = { from: tuesday, to: thursday };
  const result = rangeOverlaps(leftRange, rightRange, defaultDateLib);
  expect(result).toBe(true);
});

test("should return true when right date range contains left date range", () => {
  const rightRange = { from: sunday, to: nextWeekSunday };
  const result = rangeOverlaps(leftRange, rightRange, defaultDateLib);
  expect(result).toBe(true);
});

test("should return true when a date range is inverted", () => {
  const rightRange = { to: sunday, from: nextWeekSunday };
  const result = rangeOverlaps(leftRange, rightRange, defaultDateLib);
  expect(result).toBe(true);
});

test('should return false on the edge of the "from" date', () => {
  const rightRange = { from: day(2000, 1, 1), to: sunday };
  const result = rangeOverlaps(leftRange, rightRange, defaultDateLib);
  expect(result).toBe(false);
});

test('should return false on the edge of the "to" date', () => {
  const rightRange = { from: nextWeekSunday, to: day(2077, 1, 1) };
  const result = rangeOverlaps(leftRange, rightRange, defaultDateLib);
  expect(result).toBe(false);
});

test("should return false when a date range is inverted", () => {
  const rightRange = { to: nextWeekSunday, from: day(2077, 1, 1) };
  const result = rangeOverlaps(leftRange, rightRange, defaultDateLib);
  expect(result).toBe(false);
});
