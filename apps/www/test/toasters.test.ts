import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";
import { chunksOf } from "../../../bench/src/www";

const dist = resolve(import.meta.dirname, "../dist");

for (const [name, words, element] of [
  ["Sonner", "HTTP error! status", "data-sonner-toaster"],
  ["Toast", "`toast-${", 'data-slot="toast-viewport"'],
] as const)
  test(`each page that can call a toast of ${name} has a place for it, and no other page loads it`, () => {
    const { text, pages } = chunksOf(dist);
    const callers = [...text].filter(([, code]) => code.includes(words)).map(([file]) => file);
    expect(callers).toHaveLength(1);
    const calling = [...pages].filter(([, files]) => files.some((file) => callers.includes(file))).map(([page]) => page);
    const holding = [...pages.keys()].filter((page) => readFileSync(`${dist}/${page}`, "utf8").includes(element));
    expect(calling.length).toBeGreaterThan(1);
    expect(holding).toEqual(calling);
  });
