import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { expect } from "@playwright/test";

const root = new URL("../../../../", import.meta.url);

describe("calendar registry items", () => {
  test("use the react-day-picker v10 month_grid class key", () => {
    const source = readFileSync(new URL("packages/ui/src/ui/calendar.tsx", root), "utf8");
    expect(source).not.toContain('table: "w-full border-collapse"');
    expect(source).toContain('month_grid: cn("w-full border-collapse", names.month_grid)');
  });
});
