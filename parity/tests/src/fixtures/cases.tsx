import { describe, expect, it, test } from "vitest";
import { describeSuite, sizes } from "./shared";

const slow = it.skipIf(process.env.CI);

function pair(kind: string) {
  it(`${kind}: opens`, () => {});
  it(`${kind}: closes`, () => {});
}

describe("<Thing />", () => {
  describeSuite(<div />, () => ({ role: "dialog", skip: ["two"] }));
  describeSuite(<div />, () => ({}));

  describe.each([["click"], ["hover"]])("opened by %s", (trigger) => {
    it(`reacts to ${trigger}`, () => {});
  });

  it.each([
    { key: "ArrowUp", to: { index: 1 } },
    { key: "ArrowDown", to: { index: 2 } },
  ])("$key moves to $to.index", () => {});

  it.each`
    left | right
    ${1} | ${2}
    ${3} | ${4}
  `("adds $left and $right", () => {});

  for (const size of sizes) it("is " + size, () => {});
  ["Enter", " "].map((key) => slow(`presses "${key}"`, () => {}));
  for (let index = 0; index < 2; index++) pair(`round ${index}`);

  it("twice", () => {});
  it("twice", () => {});
  it.skip("never", () => {});
  test.todo("later");
  it.each([[[() => 1, 100]], [[function least() {}, 5]]])("from %s", () => {});
  it("names nothing inside", () => {
    expect(["a"].map((name) => ({ it: name }))).toEqual([]);
  });

  if (process.env.BROWSER) it("only in a browser", () => {});
  it.each(loadFixtures())("fixture %s", () => {});
  describe.for(sizes)("size %s", (size) => {
    test(`fits ${size}`, () => {});
  });
});

declare function loadFixtures(): string[];
