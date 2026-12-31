import assert from "node:assert/strict";
import { test } from "node:test";
import { along, between, beyond, lengthOf, levelOf, nearest, pack, pointed, polygon, reach, resolve, rings, sectorPath, sideOf, sliceAt, slices, spokes, unpack } from "../../src/lib/chart/polar.ts";

const near = (real: number, wanted: number, by = 0.01) => assert.ok(Math.abs(real - wanted) <= by, `${real} is not ${wanted}`);

test("a radius is pixels, a share of the room, or both", () => {
  assert.deepEqual(reach(60, 0), { share: 0, px: 60 });
  assert.deepEqual(reach("80%", 0), { share: 0.8, px: 0 });
  assert.deepEqual(reach(undefined, "80%"), { share: 0.8, px: 0 });
  assert.equal(resolve(reach("80%", 0), 120), 96);
  assert.equal(lengthOf(reach(60, 0)), "60px");
  assert.equal(lengthOf(beyond(reach("80%", 0), 20)), "calc(var(--r)*0.8 + 20px)");
});

test("a share and its pixels survive arithmetic in one number", () => {
  for (const share of [0, 0.1, 0.3333, 0.5, 0.8, 1]) for (const px of [-40, 0, 0.5, 10, 25, 300]) assert.deepEqual(unpack(pack({ share, px: 0 }) + px), { share, px });
  assert.deepEqual(between(reach(60, 0), reach("80%", 0), 0.5), { share: 0.4, px: 30 });
});

test("the slices of the pies of shadcn", () => {
  const list = slices([275, 200, 187, 173, 90]);
  near(list[0]!.end, 107.03);
  near(list.at(-1)!.end, 360);
  const { x, y } = along(120, list[0]!.middle);
  near(125 + x, 196.4, 0.1);
  near(125 + y, 28.5, 0.1);
  assert.deepEqual(slices([0, 0]).map(({ start, end }) => [start, end]), [[0, 0], [0, 0]]);
});

const ring = (count: number, inner: number, outer: number) => rings(count, 1, reach(inner, 0), reach(outer, 0))[0]!.map((one) => [one.inner.px, one.outer.px]);

test("the rings of shadcn's radial charts", () => {
  assert.deepEqual(ring(5, 30, 110), [[31.6, 43.6], [47.6, 59.6], [63.6, 75.6], [79.6, 91.6], [95.6, 107.6]]);
  assert.deepEqual(ring(5, 30, 100)[0], [31.4, 42.4]);
  assert.deepEqual(ring(1, 65, 95), [[68, 92]]);
  assert.deepEqual(ring(1, 80, 110), [[83, 107]]);
  assert.deepEqual(ring(1, 80, 90), [[81, 89]]);
  assert.deepEqual(rings(2, 1, reach(0, 0), reach("80%", 0))[0], [{ inner: { share: 0.04, px: 0 }, outer: { share: 0.36, px: 0 } }, { inner: { share: 0.44, px: 0 }, outer: { share: 0.76, px: 0 } }]);
});

test("a radar goes round clockwise from the top", () => {
  assert.deepEqual(spokes(6), [90, 30, -30, -90, -150, -210]);
  const { x, y } = along(104, 30);
  near(125 + x, 215.07);
  near(125 + y, 73);
  assert.equal(polygon([10, 10], [90, -90]), "M0,-10L0,10Z");
  assert.deepEqual([90, 30, -30, -90, -150, -210].map((angle) => sideOf(angle)), ["middle", "start", "start", "middle", "end", "end"]);
  assert.deepEqual([90, 30, -30, -90, -150, -210].map((angle) => levelOf(angle)), ["end", "middle", "middle", "start", "middle", "middle"]);
});

test("a pointer finds its slice and its spoke", () => {
  const list = slices([1, 1, 2]);
  assert.equal(sliceAt(list, 50, -50, 0, 96), 0);
  assert.equal(sliceAt(list, -50, -50, 0, 96), 1);
  assert.equal(sliceAt(list, 0, 50, 0, 96), 2);
  assert.equal(sliceAt(list, 0, 50, 60, 96), -1);
  assert.equal(nearest(spokes(6), 95, 360), 0);
  assert.equal(nearest(spokes(6), 175, 360), 5);
  assert.equal(pointed(-50, -1, { start: 0, end: 90 }), undefined);
});

test("a ring with round corners never cuts deeper than half its width", () => {
  assert.match(sectorPath(81, 89, { start: 0, end: 200 }, 10), /A4,4/);
  assert.match(sectorPath(81, 89, { start: 0, end: 0.5 }, 10), /^M89,0A89,89/);
  assert.equal(sectorPath(10, 20, { start: 30, end: 30 }), "");
});
