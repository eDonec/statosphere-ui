import { describe, test } from "node:test";
import { expect } from "@playwright/test";
import { allToggled, alphanumeric, compare, facetsOf, includes, isOneOf, pagesOf, toggled } from "../../src/lib/data-table";

describe("sorting", () => {
  test("text goes by its letters, in either case", () => {
    expect(["ken99@example.com", "Abe45@example.com", "Silas22@example.com", "carmella@example.com"].toSorted(compare)).toEqual([
      "Abe45@example.com", "carmella@example.com", "ken99@example.com", "Silas22@example.com",
    ]);
  });
  test("numbers in a text go by their value", () => {
    expect(["TASK-100", "TASK-20", "TASK-3"].toSorted(compare)).toEqual(["TASK-3", "TASK-20", "TASK-100"]);
  });
  test("a text that begins another goes first", () => expect(alphanumeric("item", "item 2")).toBeLessThan(0));
  test("text goes before a number", () => expect(alphanumeric("a", "1")).toBeLessThan(0));
  test("numbers go by their value", () => expect([837, 9, 242].toSorted(compare)).toEqual([9, 242, 837]));
  test("the same values are equal", () => expect([compare("A1", "a1"), compare(2, 2)]).toEqual([0, 0]));
  test("no direction keeps the order", () => expect(["b", "a"].toSorted((left, right) => 0 * compare(left, right))).toEqual(["b", "a"]));
});

describe("filtering", () => {
  test("finds a part of a text in either case", () => {
    expect(includes("Abe45@example.com", "aBE")).toBe(true);
    expect(includes("Abe45@example.com", "ken")).toBe(false);
    expect(includes(316, "31")).toBe(true);
  });
  test("an empty search finds all", () => expect(includes("a", "")).toBe(true));
  test("a choice of values keeps those, and no choice keeps all", () => {
    expect([isOneOf("todo", ["todo", "done"]), isOneOf("backlog", ["todo"]), isOneOf("backlog", [])]).toEqual([true, false, true]);
  });
  test("counts the rows of each value", () => expect(facetsOf(["todo", "done", "todo"])).toEqual({ todo: 2, done: 1 }));
});

describe("selection", () => {
  test("a row is added once and taken away", () => {
    expect(toggled(["a"], "b")).toEqual(["a", "b"]);
    expect(toggled(["a", "b"], "a")).toEqual(["b"]);
    expect(toggled(["a"], "a", true)).toEqual(["a"]);
    expect(toggled(["a"], "b", false)).toEqual(["a"]);
  });
  test("the rows of a page change together, and the others stay", () => {
    expect(allToggled(["z", "a"], ["a", "b"], true)).toEqual(["z", "a", "b"]);
    expect(allToggled(["z", "a", "b"], ["a", "b"], false)).toEqual(["z"]);
  });
});

test("the last page may be short, and there is always one", () => expect([pagesOf(100, 25), pagesOf(101, 25), pagesOf(0, 10)]).toEqual([4, 5, 1]));
