import { describe, test } from "node:test";
import { expect } from "@playwright/test";
import { choose, type Selected } from "../../src/lib/calendar";

describe("range", () => {
  const range = { from: "2023-07-01", to: "2023-07-05" };

  test("update the selected range on select", () => {
    expect(choose("2023-07-10", range, { mode: "range" })).toEqual({ from: "2023-07-01", to: "2023-07-10" });
  });
  test("a first day over nothing is a whole range when max is given", () => {
    expect(choose("2023-07-10", null, { mode: "range", max: 5 })).toEqual({ from: "2023-07-10", to: "2023-07-10" });
  });
  test("reset range if new range exceeds max days", () => {
    const first = choose("2023-07-01", null, { mode: "range", max: 5 });
    expect(choose("2023-07-10", first, { mode: "range", max: 5 })).toEqual({ from: "2023-07-10", to: undefined });
  });
  test("reset range if new range is less than min days", () => {
    const first = choose("2023-07-01", null, { mode: "range", min: 5 });
    expect(first).toEqual({ from: "2023-07-01", to: undefined });
    expect(choose("2023-07-03", first, { mode: "range", min: 5 })).toEqual({ from: "2023-07-03", to: undefined });
  });
  test("exclude disabled dates when selecting range", () => {
    const options = { mode: "range", excludeDisabled: true, disabled: [{ from: "2023-07-05", to: "2023-07-07" }] } as const;
    const first = choose("2023-07-01", null, options);
    expect(first).toEqual({ from: "2023-07-01", to: "2023-07-01" });
    expect(choose("2023-07-10", first, options)).toEqual({ from: "2023-07-10", to: undefined });
    expect(choose("2023-07-10", null, options)).toEqual({ from: "2023-07-10", to: "2023-07-10" });
  });
});

describe("multiple", () => {
  const dates = ["2023-10-01", "2023-10-02"];
  const pick = (date: string, selected: Selected, own: object = {}) => choose(date, selected, { mode: "multiple", ...own });

  test("adds a day and takes it away", () => {
    expect(pick("2023-10-03", dates)).toEqual([...dates, "2023-10-03"]);
    expect(pick("2023-10-01", dates)).toEqual(["2023-10-02"]);
  });
  test("keeps the least, and starts again over the most", () => {
    expect(pick("2023-10-01", dates, { min: 2 })).toBe(dates);
    expect(pick("2023-10-03", dates, { max: 2 })).toEqual(["2023-10-03"]);
  });
  test("keeps the last day when one is required", () => {
    expect(pick("2023-10-01", ["2023-10-01"], { required: true })).toEqual(["2023-10-01"]);
  });
});

describe("single", () => {
  test("takes the day, and gives it back unless required", () => {
    expect(choose("2023-10-02", "2023-10-01", { mode: "single" })).toBe("2023-10-02");
    expect(choose("2023-10-01", "2023-10-01", { mode: "single" })).toBeNull();
    expect(choose("2023-10-01", "2023-10-01", { mode: "single", required: true })).toBe("2023-10-01");
  });
});
