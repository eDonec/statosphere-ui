import { describe, test } from "node:test";
import { expect } from "@playwright/test";
import { day, defaultDateLib, getBroadcastWeeksInMonth } from "./day-picker";

describe("getBroadcastWeeksInMonth", () => {
  const months = [
    [day(2023, 0, 1), 5],
    [day(2023, 1, 1), 4],
    [day(2023, 2, 1), 4],
    [day(2023, 3, 1), 5],
    [day(2023, 4, 1), 4],
    [day(2023, 5, 1), 4],
    [day(2023, 6, 1), 5],
    [day(2023, 7, 1), 4],
    [day(2023, 8, 1), 4],
    [day(2023, 9, 1), 5],
    [day(2023, 10, 1), 4],
    [day(2023, 11, 1), 5],
  ] as const;
  for (const [month, expectedWeeks] of months) test(`returns ${expectedWeeks} weeks for ${month}`, () => {
    expect(getBroadcastWeeksInMonth(month, defaultDateLib)).toBe(expectedWeeks);
  });
});
