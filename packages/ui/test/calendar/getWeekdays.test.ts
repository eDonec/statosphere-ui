import { beforeEach, describe, test } from "node:test";
import { expect } from "@playwright/test";
import { type CalendarDate, DateLib, day, defaultDateLib, getWeekdays, weekdayOf } from "./day-picker";

let result: CalendarDate[];

describe("when rendered without a locale", () => {
  beforeEach(() => {
    result = getWeekdays(defaultDateLib);
  });
  test("should return 7 days", () => {
    expect(result).toHaveLength(7);
  });
  test("should return Sunday as first day", () => {
    expect(weekdayOf(result[0])).toBe(0);
  });
});

for (const weekStartsOn of [0, 1, 2, 3, 4, 5, 6]) {
  describe(`when week start on ${weekStartsOn}`, () => {
    beforeEach(() => {
      result = getWeekdays(new DateLib({ locale: "es", weekStartsOn }));
    });
    test("the first date should be weekStartsOn", () => {
      expect(weekdayOf(result[0])).toBe(weekStartsOn);
    });
  });
}

describe("when using ISO week", () => {
  beforeEach(() => {
    result = getWeekdays(
      new DateLib({ locale: "es", weekStartsOn: 3 }),
      true,
      undefined
    );
  });
  test("should return Monday as first day", () => {
    expect(weekdayOf(result[0])).toBe(1);
  });
});
