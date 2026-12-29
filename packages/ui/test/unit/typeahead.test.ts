import assert from "node:assert/strict";
import { test } from "node:test";
import { typeahead } from "../../src/behaviours/typeahead.ts";

const press = (search: ReturnType<typeof typeahead>, names: readonly (string | undefined)[], keys: string, at = -1): number => [...keys].reduce((now, key) => {
  const next = search.seek(key, names, now);
  return next < 0 ? now : next;
}, at);

test("the same letter again goes to the next name that begins with it, and round", () => {
  const search = typeahead();
  const names = ["one", "two", "three"];
  assert.equal(press(search, names, "t"), 1);
  assert.equal(press(search, names, "t", 1), 2);
  assert.equal(press(search, names, "t", 2), 1);
});

test("a name that begins with the letter twice is found by typing it twice", () => {
  assert.equal(press(typeahead(), ["apple", "aaron", "apricot"], "a"), 0);
  assert.equal(press(typeahead(), ["apple", "aaron", "apricot"], "aa"), 1);
});

test("a word that is typed after a pause begins after the current name, and goes round", (context) => {
  context.mock.timers.enable({ apis: ["setTimeout"] });
  const search = typeahead();
  const names = ["Toy Story 2", "Toy Story 3", "Toy Story 4"];
  let at = press(search, names, "toy");
  assert.equal(at, 0);
  at = press(search, names, "toy", at);
  assert.equal(at, 0);
  for (const expected of [1, 2, 0]) {
    context.mock.timers.tick(750);
    at = press(search, names, "toy", at);
    assert.equal(at, expected);
  }
});

test("a capital is the same letter, in every language of the visitor", (context) => {
  context.mock.method(String.prototype, "toLocaleLowerCase", () => assert.fail());
  assert.equal(press(typeahead(), ["one", "two", "three"], "T"), 1);
  assert.equal(press(typeahead(), ["Istanbul"], "i"), 0);
  assert.equal(press(typeahead(), ["Istanbul"], "I"), 0);
});

test("a name that is left out is not found and does not keep the same letter from going on", () => {
  assert.equal(press(typeahead(), [undefined, "apricot", "banana"], "a"), 1);
  const search = typeahead();
  assert.equal(press(search, [undefined, "apple", "avocado"], "a"), 1);
  assert.equal(press(search, [undefined, "apple", "avocado"], "a", 1), 2);
});

test("it is active from the first letter until the pause", (context) => {
  context.mock.timers.enable({ apis: ["setTimeout"] });
  const search = typeahead();
  assert.equal(search.active(), false);
  press(search, ["one"], "o");
  assert.equal(search.active(), true);
  context.mock.timers.tick(750);
  assert.equal(search.active(), false);
});
