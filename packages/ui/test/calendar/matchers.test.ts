import { describe, test } from "node:test";
import { expect } from "@playwright/test";
import { matches } from "../../src/lib/calendar";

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
