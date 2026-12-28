import { describe, test } from "node:test";
import { expect } from "@playwright/test";
import { type CalendarDate, day, defaultDateLib, rangeContainsModifiers, weekdayOf } from "./day-picker";

const sunday = day(2024, 8, 1);
const monday = day(2024, 8, 2);
const tuesday = day(2024, 8, 3);
const wednesday = day(2024, 8, 4);
const thursday = day(2024, 8, 5);
const friday = day(2024, 8, 6);
const saturday = day(2024, 8, 7);
const nextWeekSunday = day(2024, 8, 8);

const testRange = { from: monday, to: saturday };

describe("when the matcher is a boolean", () => {
  const matcher = true;
  const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
  test("should return the boolean", () => {
    expect(result).toBe(matcher);
  });
});

describe("when matching a single date", () => {
  test("should return true when matching a date in the range", () => {
    const matcher = thursday;
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(true);
  });
  test('should return true when matching the "from" date', () => {
    const matcher = monday;
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(true);
  });
  test('should return true when matching the "to" date', () => {
    const matcher = saturday;
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(true);
  });
  test('should return false on the edge of the "from" date', () => {
    const matcher = sunday;
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(false);
  });
  test('should return false on the edge of the "to" date', () => {
    const matcher = nextWeekSunday;
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(false);
  });
});

describe("when matching an array of dates", () => {
  test("should return true", () => {
    const matcher = [sunday, wednesday, nextWeekSunday];
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(true);
  });
  test("should return false", () => {
    const matcher = [sunday, nextWeekSunday];
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(false);
  });
});

describe("when matching date range", () => {
  test('should return true when matching the "from" date', () => {
    const matcher = { from: sunday, to: monday };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(true);
  });
  test('should return true when matching the "to" date', () => {
    const matcher = { from: saturday, to: nextWeekSunday };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(true);
  });

  test("should return true when date range contains matcher", () => {
    const matcher = { from: tuesday, to: thursday };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(true);
  });
  test("should return true when matcher contains date range", () => {
    const matcher = { from: sunday, to: nextWeekSunday };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(true);
  });

  test('should return false on the edge of the "from" date', () => {
    const matcher = { from: day(2000, 1, 1), to: sunday };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(false);
  });
  test('should return false on the edge of the "to" date', () => {
    const matcher = { from: nextWeekSunday, to: day(2077, 1, 1) };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(false);
  });
  test("should return false if matcher is an incomplete date range", () => {
    const matcher = { from: monday };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(false);
  });
});

describe("when matching the day of week", () => {
  test("should return true", () => {
    const matcher: DayOfWeek = {
      dayOfWeek: [weekdayOf(monday)]
    };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(true);
  });
  test("should return false", () => {
    const matcher: DayOfWeek = {
      dayOfWeek: [weekdayOf(sunday)]
    };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(false);
  });
});

describe("when matching date interval (closed)", () => {
  test('should return true when matching the "from" date', () => {
    const matcher = { after: sunday, before: tuesday };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(true);
  });
  test('should return true when matching the "to" date', () => {
    const matcher = { after: friday, before: nextWeekSunday };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(true);
  });

  test("should return true when date range contains matcher", () => {
    const matcher = { after: tuesday, before: thursday };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(true);
  });
  test("should return true when matcher contains date range", () => {
    const matcher = { after: sunday, before: nextWeekSunday };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(true);
  });

  test('should return false on the edge of the "from" date', () => {
    const matcher = { after: day(2000, 1, 1), before: monday };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(false);
  });
  test('should return false on the edge of the "to" date', () => {
    const matcher = { after: saturday, before: day(2077, 1, 1) };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(false);
  });
});

describe("when matching date interval (open)", () => {
  test('should return true when matching the "from" date', () => {
    const matcher = { before: tuesday, after: saturday };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(true);
  });
  test('should return true when matching the "to" date', () => {
    const matcher = { before: monday, after: friday };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(true);
  });
  test("should return false when date range is not part of the matcher", () => {
    const matcher = { before: monday, after: saturday };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(false);
  });
});

describe("when matching the date after", () => {
  test('should return true when matching the "from" date', () => {
    const matcher = { after: sunday };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(true);
  });
  test('should return true when matching the "to" date', () => {
    const matcher = { after: friday };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(true);
  });

  test("should return false", () => {
    const matcher = { after: saturday };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(false);
  });
});

describe("when matching the date before", () => {
  test('should return true when matching the "from" date', () => {
    const matcher = { before: tuesday };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(true);
  });
  test('should return true when matching the "to" date', () => {
    const matcher = { before: nextWeekSunday };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(true);
  });

  test("should return false", () => {
    const matcher = { before: monday };
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(false);
  });
});

describe("when the matcher is a function", () => {
  test('should return true when matching the "from" date', () => {
    const matcher = (date: CalendarDate) => date === monday;
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(true);
  });
  test('should return true when matching the "to" date', () => {
    const matcher = (date: CalendarDate) => date === saturday;
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(true);
  });
  test("should return false", () => {
    const matcher = (date: CalendarDate) => date === nextWeekSunday;
    const result = rangeContainsModifiers(testRange, [matcher], defaultDateLib);
    expect(result).toBe(false);
  });
});
