import { describe, test } from "node:test";
import { expect } from "@playwright/test";
import { matches, resolve, resolveAll } from "../../src/lib/calendar";

const day = "2024-09-04";
const nothing = [{}, null, undefined] as never[];

const shapes: [name: string, rule: object][] = [
  ["DateInterval", { before: "2024-09-05", after: "2024-09-03" }],
  ["DateRange", { from: day }],
  ["DateAfter", { after: "2024-09-03" }],
  ["DateBefore", { before: "2024-09-05" }],
  ["DayOfWeek", { dayOfWeek: [3] }],
  ["array of dates", ["2024-09-03", day]],
];

describe("the shape of a matcher", () => {
  for (const [name, rule] of shapes) {
    test(`a ${name} is known by its fields`, () => {
      expect(matches(day, rule as never)).toBe(true);
      expect(matches("2024-08-20", rule as never)).toBe(name === "DateBefore");
    });
  }
  test("an empty object, null and undefined match nothing", () => {
    for (const rule of nothing) {
      expect(matches(day, rule)).toBe(false);
      expect(matches(day, [rule])).toBe(false);
    }
  });
  test("an array of other objects is not an array of dates", () => {
    expect(matches(day, [{}, {}] as never)).toBe(false);
  });
});

describe("a date that depends on the visitor", () => {
  const now = "2031-03-09";

  test("takes the digits it leaves open from today", () => {
    expect(resolve("today", now)).toBe(now);
    expect(resolve("XXXX-01-12", now)).toBe("2031-01-12");
    expect(resolve("XXXX-XX-12", now)).toBe("2031-03-12");
    expect(resolve("2024-01-12", now)).toBe("2024-01-12");
  });
  test("is no date before today is known", () => {
    expect(resolve("XXXX-01-12", "")).toBe("");
    expect(resolveAll("today", "")).toBeNull();
    expect(matches("2031-03-09", "today", "")).toBe(false);
  });
  test("stands in lists, ranges and matchers", () => {
    expect(resolveAll(["today", "2024-01-01"], now)).toEqual([now, "2024-01-01"]);
    expect(resolveAll({ from: "XXXX-01-12", to: "XXXX-02-11" }, now)).toEqual({ from: "2031-01-12", to: "2031-02-11" });
    expect(matches("2031-03-08", { before: "today" }, now)).toBe(true);
    expect(matches("2031-01-13", { from: "XXXX-01-12", to: "XXXX-01-26" }, now)).toBe(true);
    expect(matches("2030-01-13", { from: "XXXX-01-12", to: "XXXX-01-26" }, now)).toBe(false);
  });
});
