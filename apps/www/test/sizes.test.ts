import { resolve } from "node:path";
import { expect, test } from "@playwright/test";
import { type Group, recorded, scriptsOf, sum } from "../../../bench/src/www";

const room = 1.02;
const average = ({ pages, sum }: Group): number => sum.gzip / pages;
const now = () => sum(scriptsOf(resolve(import.meta.dirname, "../dist")));

test("a page without a chart loads no more script than bench/www.json records", () => {
  const [is, before] = [now(), recorded()];
  expect(average(is), "bytes of the average page").toBeLessThanOrEqual(average(before) * room);
  expect(average(is.whole), "bytes of the average page with the scripts written into it").toBeLessThanOrEqual(average(before.whole) * room);
  expect(is.median.gzip, "bytes of the page in the middle").toBeLessThanOrEqual(before.median.gzip * room);
  expect(is.button.gzip, "bytes of a page with buttons alone").toBeLessThanOrEqual(before.button.gzip * room);
});

test("a page with a chart loads no more script than bench/www.json records", () => {
  const [{ charts }, { charts: before }] = [now(), recorded()];
  expect(charts, "pages that load a part of a chart").toBeDefined();
  expect(before, "the record of the pages with a chart").toBeDefined();
  expect(average(charts!), "bytes of the average page").toBeLessThanOrEqual(average(before!) * room);
  expect(average(charts!.whole), "bytes of the average page with the scripts written into it").toBeLessThanOrEqual(average(before!.whole) * room);
});
