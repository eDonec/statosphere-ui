import { resolve } from "node:path";
import { expect, test } from "@playwright/test";
import { recorded, scriptsOf, sum } from "../../../bench/src/www";

test("a page of the site loads no more script than bench/www.json records", () => {
  const { pages, sum: all, median, button } = sum(scriptsOf(resolve(import.meta.dirname, "../dist")));
  const before = recorded();
  const room = 1.02;
  expect(all.gzip / pages, "bytes of the average page").toBeLessThanOrEqual((before.sum.gzip / before.pages) * room);
  expect(median.gzip, "bytes of the page in the middle").toBeLessThanOrEqual(before.median.gzip * room);
  expect(button.gzip, "bytes of a page with buttons alone").toBeLessThanOrEqual(before.button.gzip * room);
});
