import { describe, test } from "node:test";
import { expect } from "@playwright/test";
import { day, defaultDateLib, startOfBroadcastWeek } from "./day-picker";

describe("startOfBroadcastWeek", () => {
  const months = [
    [day(2023, 0, 1), day(2022, 11, 26)],
    [day(2023, 1, 1), day(2023, 0, 30)],
    [day(2023, 2, 1), day(2023, 1, 27)],
    [day(2023, 3, 1), day(2023, 2, 27)],
    [day(2023, 4, 1), day(2023, 4, 1)],
    [day(2023, 5, 1), day(2023, 4, 29)],
    [day(2023, 6, 1), day(2023, 5, 26)],
    [day(2023, 7, 1), day(2023, 6, 31)],
    [day(2023, 8, 1), day(2023, 7, 28)],
    [day(2023, 9, 1), day(2023, 8, 25)],
    [day(2023, 10, 1), day(2023, 9, 30)],
    [day(2023, 11, 1), day(2023, 10, 27)]
  ];
  for (const [inputDate, expectedDate] of months) test(`startOfBroadcastWeek(${inputDate}) should return ${expectedDate}`, () => {
    expect(startOfBroadcastWeek(inputDate, defaultDateLib)).toEqual(
      expectedDate
    );
  });
});
