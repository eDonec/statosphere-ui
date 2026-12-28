import { describe, test } from "node:test";
import { expect } from "@playwright/test";
import { type Modifiers, day, labelDayButton, labelGrid, labelGridcell, labelMonthDropdown, labelNav, labelNext, labelPrevious, labelWeekNumber, labelWeekNumberHeader, labelWeekday, labelYearDropdown, today } from "./day-picker";

describe("labelDayButton", () => {
  const date = day(2022, 10, 21);
  const dayModifiers: Modifiers = {
    disabled: false,
    focusable: false,
    focused: false,
    hidden: false,
    outside: false,
    range_end: false,
    range_middle: false,
    range_start: false,
    selected: false,
    today: false
  };

  describe("when the day is selected", () => {
    test("return the label", () => {
      expect(labelDayButton(date, { ...dayModifiers, selected: true })).toEqual(
        "Monday, November 21st, 2022, selected"
      );
    });
  });

  describe("when the day is today", () => {
    test("return the label", () => {
      expect(labelDayButton(date, { ...dayModifiers, today: true })).toEqual(
        "Today, Monday, November 21st, 2022"
      );
    });
  });

  test("should return the localized label", () => {
    expect(labelDayButton(date, dayModifiers, { locale: "es" })).toEqual(
      "lunes, 21 de noviembre de 2022"
    );
  });
});

describe("labelGrid", () => {
  const date = day(2022, 10, 21);

  test("return the label", () => {
    expect(labelGrid(date)).toEqual("November 2022");
  });
});

describe("labelGridcell", () => {
  const date = day(2022, 10, 21);

  test("return the label", () => {
    expect(labelGridcell(date)).toEqual("Monday, November 21st, 2022");
  });
});

describe("labelMonthDropdown", () => {
  test("should return the label", () => {
    expect(labelMonthDropdown({})).toEqual("Choose the Month");
  });
});

describe("labelNav", () => {
  test("should return the label", () => {
    expect(labelNav()).toEqual("");
  });
});

describe("labelNext", () => {
  test("should return the label", () => {
    expect(labelNext(today())).toEqual("Go to the Next Month");
  });
});

describe("labelPrevious", () => {
  test("should return the label", () => {
    expect(labelPrevious(today())).toEqual("Go to the Previous Month");
  });
});

describe("labelWeekNumber", () => {
  test("should return the label", () => {
    expect(labelWeekNumber(2)).toEqual("Week 2");
  });
});

describe("labelWeekNumberHeader", () => {
  test("should return the label", () => {
    expect(labelWeekNumberHeader()).toEqual("Week Number");
  });
});

describe("labelWeekday", () => {
  const date = day(2022, 10, 21);

  test("should return the formatted weekday name", () => {
    expect(labelWeekday(date)).toEqual("Monday");
  });

  describe("when a locale is passed in", () => {
    test("should format using the locale", () => {
      expect(labelWeekday(date, { locale: "es" })).toEqual("lunes");
    });
  });
});

describe("labelYearDropdown", () => {
  test("should return the label", () => {
    expect(labelYearDropdown()).toEqual("Choose the Year");
  });
});
