import { describe, it } from "node:test";
import { expect } from "@playwright/test";
import { type CalendarDate, day, defaultDateLib, rangeContainsDayOfWeek } from "./day-picker";

const sunday = day(2024, 8, 1);
const monday = day(2024, 8, 2);
const friday = day(2024, 8, 6);
const saturday = day(2024, 8, 7);
const nextWeekSunday = day(2024, 8, 8);

describe("should return false", () => {
  const testCases: Array<[{ from: CalendarDate; to: CalendarDate }, number | number[]]> = [
    [{ from: monday, to: saturday }, 0],
    [{ from: monday, to: friday }, [0, 6]],
    [{ from: sunday, to: friday }, 6]
  ];

  for (const [range, dayOfWeek] of testCases) {
    it(`range from ${range.from} to ${range.to} should not contain ${JSON.stringify(dayOfWeek)}`, () => {
      expect(rangeContainsDayOfWeek(range, dayOfWeek, defaultDateLib)).toBe(
        false
      );
    });
  }
});

describe("should return true", () => {
  const testCases: Array<[{ from: CalendarDate; to: CalendarDate }, number | number[]]> = [
    [{ from: sunday, to: saturday }, 0],
    [{ from: monday, to: friday }, 1],
    [{ from: monday, to: friday }, 2],
    [{ from: monday, to: friday }, 3],
    [{ from: monday, to: friday }, 4],
    [{ from: monday, to: friday }, 5],
    [{ from: monday, to: saturday }, 6],
    [{ from: monday, to: saturday }, [0, 6]],
    [{ from: monday, to: nextWeekSunday }, 0],
    [{ from: monday, to: nextWeekSunday }, 6]
  ];

  for (const [range, dayOfWeek] of testCases) {
    it(`range from ${range.from} to ${range.to} should contain ${JSON.stringify(dayOfWeek)}`, () => {
      expect(rangeContainsDayOfWeek(range, dayOfWeek, defaultDateLib)).toBe(
        true
      );
    });
  }
});
