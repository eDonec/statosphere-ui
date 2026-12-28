import { describe, test } from "node:test";
import { expect } from "@playwright/test";
import { day, defaultDateLib, endOfBroadcastWeek } from "./day-picker";

const testCases = [
  [day(2023, 0, 1), day(2023, 0, 29)],
  [day(2023, 1, 1), day(2023, 1, 26)],
  [day(2023, 2, 1), day(2023, 2, 26)],
  [day(2023, 3, 1), day(2023, 3, 30)],
  [day(2023, 4, 1), day(2023, 4, 28)],
  [day(2023, 5, 1), day(2023, 5, 25)],
  [day(2023, 6, 1), day(2023, 6, 30)],
  [day(2023, 7, 1), day(2023, 7, 27)],
  [day(2023, 8, 1), day(2023, 8, 24)],
  [day(2023, 9, 1), day(2023, 9, 29)],
  [day(2023, 10, 1), day(2023, 10, 26)],
  [day(2023, 11, 1), day(2023, 11, 31)]
];

describe("endOfBroadcastWeek", () => {
  for (const [date, expected] of testCases) test(`${date} should return ${expected}`, () => {
    const result = endOfBroadcastWeek(date, defaultDateLib);
    expect(result).toEqual(expected);
  });
});
