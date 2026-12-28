import { it } from "node:test";
import { expect } from "@playwright/test";
import { day, defaultDateLib, getPreviousMonth } from "./day-picker";

it("should return undefined if navigation is disabled", () => {
  const firstDisplayedMonth = day(2022, 0, 1);
  const calendarStartMonth = day(2022, 0, 1);
  const props = {
    disableNavigation: true,
    pagedNavigation: false,
    numberOfMonths: 1
  };

  const result = getPreviousMonth(
    firstDisplayedMonth,
    calendarStartMonth,
    props,
    defaultDateLib
  );

  expect(result).toBeUndefined();
});

it("should return the previous month if startMonth is not provided", () => {
  const firstDisplayedMonth = day(2022, 1, 1);
  const props = {
    disableNavigation: false,
    pagedNavigation: false,
    numberOfMonths: 1
  };

  const result = getPreviousMonth(
    firstDisplayedMonth,
    undefined,
    props,
    defaultDateLib
  );

  expect(result).toEqual(day(2022, 0, 1));
});

it("should return undefined if the previous month is before the startMonth", () => {
  const firstDisplayedMonth = day(2022, 0, 1);
  const calendarStartMonth = day(2022, 0, 1);
  const props = {
    disableNavigation: false,
    pagedNavigation: false,
    numberOfMonths: 1
  };
  const result = getPreviousMonth(
    firstDisplayedMonth,
    calendarStartMonth,
    props,
    defaultDateLib
  );
  expect(result).toBeUndefined();
});

it("should return the correct previous month when pagedNavigation is true", () => {
  const firstDisplayedMonth = day(2022, 2, 1);
  const calendarStartMonth = day(2022, 0, 1);
  const props = {
    disableNavigation: false,
    pagedNavigation: true,
    numberOfMonths: 2,
    startMonth: day(2022, 0, 1)
  };

  const result = getPreviousMonth(
    firstDisplayedMonth,
    calendarStartMonth,
    props,
    defaultDateLib
  );

  expect(result).toEqual(day(2022, 0, 1));
});
