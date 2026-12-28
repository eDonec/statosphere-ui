import { describe, test } from "node:test";
import { expect } from "@playwright/test";
import { addDays, day, defaultDateLib, endOfBroadcastWeek, getBroadcastWeeksInMonth, startOfBroadcastWeek } from "./day-picker";

describe("broadcastCalendar", () => {
  test("getBroadcastWeeksInMonth should return correct number of weeks", () => {
    expect(getBroadcastWeeksInMonth(day(2023, 0, 1), defaultDateLib)).toBe(
      5
    );
    expect(getBroadcastWeeksInMonth(day(2023, 1, 1), defaultDateLib)).toBe(
      4
    );
  });

  test("startOfBroadcastWeek should return correct start date", () => {
    expect(startOfBroadcastWeek(day(2023, 0, 1), defaultDateLib)).toEqual(
      day(2022, 11, 26)
    );
    expect(startOfBroadcastWeek(day(2020, 0, 1), defaultDateLib)).toEqual(
      day(2019, 11, 30)
    );
  });

  test("endOfBroadcastWeek should return correct end date", () => {
    const startDate = startOfBroadcastWeek(
      day(2023, 0, 1),
      defaultDateLib
    );
    expect(endOfBroadcastWeek(day(2023, 0, 1), defaultDateLib)).toEqual(
      addDays(startDate, 34)
    );
  });
});
