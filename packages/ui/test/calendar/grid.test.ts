import { describe, test } from "node:test";
import { expect } from "@playwright/test";
import { daysOf, defaultLabels, headsOf, modifiersOf, monthDates, monthsFrom, type Grid } from "../../src/lib/calendar";

const june = "2023-06-01";
const grid = { system: { weekStartsOn: 0, firstWeekContainsDate: 1 }, fixedWeeks: false, showOutsideDays: true, modifiers: {} } satisfies Grid;
const heads = (months: string[], own: object = {}, fixed = false) => headsOf(months, {}, { ...grid.system, ...own }, fixed, defaultLabels, null, {});
const days = (months: string[]) => daysOf(months, grid, null, "", "", "", {}, {}, defaultLabels, null);

describe("months of a calendar", () => {
  test("have as many weeks as they touch", () => {
    expect(heads([june])).toHaveLength(1);
    expect(heads([june])[0]?.rows).toBe(5);
  });
  test("have as many ISO weeks as they touch", () => {
    expect(heads([june], { ISOWeek: true })).toHaveLength(1);
    expect(heads([june], { ISOWeek: true })[0]?.rows).toBe(5);
  });
  test("stand in the other order when reversed", () => {
    expect(monthsFrom("2023-05-01", 2, true)).toEqual([june, "2023-05-01"]);
    expect(monthsFrom("2023-05-01", 2, false)).toEqual(["2023-05-01", june]);
  });
  test("have six weeks when the weeks are fixed", () => {
    expect(heads([june], {}, true)[0]?.rows).toBe(6);
  });
  test("number their weeks", () => {
    expect(heads([june])[0]?.numbers).toEqual(["22", "23", "24", "25", "26"]);
    expect(heads(["2020-12-01"])[0]?.numbers).toEqual(["49", "50", "51", "52", "01"]);
    expect(heads(["2020-12-01"], { ISOWeek: true })[0]?.numbers).toEqual(["49", "50", "51", "52", "53"]);
  });
});

describe("days of a calendar", () => {
  test("follow week after week and month after month", () => {
    const all = days(["2023-02-01", "2023-03-01"]);
    expect(all).toHaveLength(84);
    expect(all.slice(0, 28).map(({ date }) => date)).toEqual(monthDates("2023-02-01", grid.system).slice(0, 28));
    expect(all.slice(42, 77).map(({ date }) => date)).toEqual(monthDates("2023-03-01", grid.system));
    expect(all.slice(0, 42).every(({ month }) => month === "2023-02-01")).toBe(true);
    expect(all.slice(42).every(({ month }) => month === "2023-03-01")).toBe(true);
  });
  test("are outside when they are of another month than the one shown", () => {
    expect(modifiersOf("2020-01-01", "2020-01-01", grid, null, "").outside).toBe(false);
    expect(modifiersOf("2020-01-01", "2020-02-01", grid, null, "").outside).toBe(true);
  });
  test("hold one tab stop: selected before today before the first day", () => {
    const stop = (selected: string | null, now: string) => daysOf(["2020-01-01"], grid, selected, now, "", "", {}, {}, defaultLabels, null).filter(({ tab }) => tab).map(({ date }) => date);
    expect(stop("2020-01-20", "2020-01-10")).toEqual(["2020-01-20"]);
    expect(stop(null, "2020-01-10")).toEqual(["2020-01-10"]);
    expect(stop(null, "")).toEqual(["2020-01-01"]);
  });
});
