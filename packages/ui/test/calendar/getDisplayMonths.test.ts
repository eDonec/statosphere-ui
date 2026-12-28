import { describe, it } from "node:test";
import { expect } from "@playwright/test";
import { day, defaultDateLib, getDisplayMonths } from "./day-picker";

describe("getDisplayMonths", () => {
  it("should return the months to display in the calendar", () => {
    const firstMonth = day(2020, 0);
    const expectedResult = [day(2020, 0)];
    const result = getDisplayMonths(firstMonth, undefined, {}, defaultDateLib);
    expect(result).toEqual(expectedResult);
  });

  it("should return the months to display in the calendar when the number of months is greater than 1", () => {
    const firstMonth = day(2020, 0);
    const expectedResult = [
      day(2020, 0),
      day(2020, 1),
      day(2020, 2)
    ];
    const result = getDisplayMonths(
      firstMonth,
      undefined,
      {
        numberOfMonths: 3
      },
      defaultDateLib
    );
    expect(result).toEqual(expectedResult);
  });

  it("should return the months to display in the calendar when passing a max date", () => {
    const firstMonth = day(2020, 0);
    const expectedResult = [day(2020, 0), day(2020, 1)];
    const result = getDisplayMonths(
      firstMonth,
      day(2020, 1, 10),
      {
        numberOfMonths: 3
      },
      defaultDateLib
    );
    expect(result).toEqual(expectedResult);
  });
});
