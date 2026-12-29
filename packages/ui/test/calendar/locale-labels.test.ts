import { test } from "node:test";
import { expect } from "@playwright/test";
import { defaultLabels } from "../../src/lib/calendar";
import { labelsOf } from "../../src/lib/calendar-labels";

test("the labels of a locale are in its language", () => {
  expect(labelsOf("ar-SA").labelPrevious).toBe("اذهب إلى الشهر السابق");
  expect(labelsOf("es").labelWeekNumber).toBe("Semana {}");
});
test("a region that has none takes those of the language", () => expect(labelsOf("es-MX")).toEqual(labelsOf("es")));
test("English and unknown languages take the defaults", () => {
  expect(labelsOf("en-US")).toEqual({ ...defaultLabels, labelNav: "Navigation bar" });
  expect(labelsOf("xx")).toEqual(labelsOf("en-US"));
});
