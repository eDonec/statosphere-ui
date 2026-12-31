import assert from "node:assert/strict";
import { test } from "node:test";
import { along, between, beyond, lengthOf, levelOf, pack, polygon, reach, resolve, sideOf, spokes, unpack } from "../../src/lib/chart/polar.ts";
import { rings } from "../../src/lib/chart/rings.ts";
import { sectorPath } from "../../src/lib/chart/sector.ts";
import { slices } from "../../src/lib/chart/slices.ts";
import { type Zone, zoneAt as placeAt } from "../../src/lib/chart/zone.ts";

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

const zoneAt = (zones: readonly Zone[], x: number, y: number, half: number): number => placeAt(zones.map((zone) => ({ zone })), x, y, half);

test("a pointer finds its slice and its spoke", () => {
  const pie = (inner: number) => slices([1, 1, 2]).map(({ start, end }): Zone => [start, end - start, 0, inner, 0, 96]);
  assert.equal(zoneAt(pie(0), 50, -50, 100), 0);
  assert.equal(zoneAt(pie(0), -50, -50, 100), 1);
  assert.equal(zoneAt(pie(0), 0, 50, 100), 2);
  assert.equal(zoneAt(pie(60), 0, 50, 100), -1);
  const web = spokes(6).map((turn): Zone => [turn - 30, 60, 0, 0, 0.8, 0]);
  const at = (angle: number) => zoneAt(web, along(50, angle).x, along(50, angle).y, 100);
  assert.equal(at(95), 0);
  assert.equal(at(175), 5);
  assert.equal(zoneAt([[0, 90, 0, 0, 0, 96]], -50, -1, 100), -1);
  assert.equal(zoneAt([[0, -1, 0, 0, 0, 0]], 0, 0, 100), -1);
});

test("a ring with round corners never cuts deeper than half its width", () => {
  assert.match(sectorPath(81, 89, { start: 0, end: 200 }, 10), /A4,4/);
  assert.match(sectorPath(81, 89, { start: 0, end: 0.5 }, 10), /^M89,0A89,89/);
  assert.equal(sectorPath(10, 20, { start: 30, end: 30 }), "");
});
