import { describe, test } from "node:test";
import { expect } from "@playwright/test";
import { DateLib, day, defaultDateLib, formatCaption, formatDay, formatMonthDropdown, formatWeekNumber, formatWeekdayName, formatYearDropdown } from "./day-picker";

describe("formatCaption", () => {
  const date = day(2022, 10, 21);

  test("should return the formatted caption", () => {
    expect(
      formatCaption(date, {}, new DateLib({ locale: "en-US" }))
    ).toEqual("November 2022");
  });

  describe("when a locale is passed in through dateLib argument", () => {
    test("should format using the locale", () => {
      expect(formatCaption(date, {}, new DateLib({ locale: "es" }))).toEqual(
        "noviembre 2022"
      );
    });
  });

  describe("when a locale is passed in from options", () => {
    test("should format using the locale", () => {
      expect(formatCaption(date, { locale: "es" })).toEqual("noviembre 2022");
    });
  });
});

describe("formatDay", () => {
  const date = day(2022, 10, 21);

  test("should return the formatted day", () => {
    expect(formatDay(date)).toEqual("21");
  });
});

describe("formatMonthDropdown", () => {
  const date = day(2022, 10, 21);

  test("should return the formatted month dropdown label", () => {
    expect(formatMonthDropdown(date)).toEqual("November");
  });

  describe("when a locale is passed in", () => {
    test("should format using the locale", () => {
      expect(formatMonthDropdown(date, new DateLib({ locale: "es" }))).toEqual(
        "noviembre"
      );
    });
  });
});

describe("formatWeekNumber", () => {
  test("should return the formatted week number", () => {
    expect(formatWeekNumber(10)).toEqual("10");
  });

  test("should return the formatted week number with leading zero", () => {
    expect(formatWeekNumber(1)).toEqual("01");
  });

  test("should format with the provided numeral system", () => {
    const dateLib = new DateLib({ numerals: "arab" });
    expect(formatWeekNumber(1, dateLib)).toEqual("٠١");
  });
});

describe("formatWeekdayName", () => {
  const date = day(2022, 10, 21);

  test("should return the formatted weekday name", () => {
    expect(formatWeekdayName(date)).toEqual("Mo");
  });

  describe("when a locale is passed in", () => {
    test("should format using the locale", () => {
      expect(formatWeekdayName(date, { locale: "es" })).toEqual("lu");
    });
  });
});

describe("formatYearDropdown", () => {
  test("should return the formatted weekday name", () => {
    expect(formatYearDropdown(day(2022, 0), defaultDateLib)).toEqual("2022");
  });
});
