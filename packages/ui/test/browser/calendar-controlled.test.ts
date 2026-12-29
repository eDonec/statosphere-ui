import type { Page } from "@playwright/test";
import { addDays, formatDate } from "../../src/lib/dates";
import { expect, test } from "./support";

const dateButton = (page: Page, date: string) => page.getByRole("button", { name: new RegExp(formatDate(date, "full")) });
const gridcell = (page: Page, date: string) => page.getByRole("gridcell").and(page.locator(`[data-day="${date}"]:not([data-outside])`));
const allSelected = (page: Page) => page.getByRole("gridcell").and(page.locator("[aria-selected]"));
const selected = async (page: Page, dates: string[], on = true) => {
  for (const date of dates) {
    if (on) await expect(gridcell(page, date)).toHaveAttribute("aria-selected", "true");
    else await expect(gridcell(page, date)).not.toHaveAttribute("aria-selected");
  }
};
const suite = (name: string, today: string, body: () => void) =>
  test.describe(name, () => {
    test.beforeEach(async ({ page, visit }) => {
      await page.clock.setFixedTime(new Date(`${today}T12:00:00`));
      await visit(`calendar-controlled/${name}`);
    });
    body();
  });

suite("SingleControlled", "2024-11-25", () => {
  test.beforeEach(({ page }) => dateButton(page, "2024-11-01").click());
  test("when a day is clicked > should appear as selected", async ({ page }) => {
    await selected(page, ["2024-11-01"]);
    await expect(dateButton(page, "2024-11-01")).toBeFocused();
    await expect(gridcell(page, "2024-11-01")).toHaveClass(/\brdp-selected\b/);
  });
  test("when a day is clicked > when the day is clicked again > should not appear as selected", async ({ page }) => {
    await selected(page, ["2024-11-01"]);
    await dateButton(page, "2024-11-01").click();
    await selected(page, ["2024-11-01"], false);
  });
});

suite("ControlledSelection", "2024-09-17", () => {
  test.beforeEach(async ({ page }) => {
    await dateButton(page, "2024-09-01").click();
    await dateButton(page, "2024-09-04").click();
  });
  test("a range is selected after clicking two dates", async ({ page }) => {
    await selected(page, ["2024-09-01", "2024-09-02", "2024-09-03", "2024-09-04"]);
    await selected(page, ["2024-09-05"], false);
  });
  test("a range is reset after clicking a third date", async ({ page, calls }) => {
    await dateButton(page, "2024-09-05").click();
    await expect.poll(() => calls("reset range")).toHaveLength(1);
    await selected(page, ["2024-09-05"]);
    await selected(page, ["2024-09-01", "2024-09-02", "2024-09-03", "2024-09-04", "2024-09-06"], false);
  });
});

suite("RangeReset", "2024-01-01", () => {
  test("when a day in the range is clicked > when the reset button is clicked > no day should be selected", async ({ page }) => {
    await dateButton(page, "2020-06-18").click();
    await selected(page, ["2020-06-16", "2020-06-17", "2020-06-18"]);
    await page.getByRole("button", { name: "Reset" }).click();
    await expect(allSelected(page)).toHaveCount(0);
  });
});

suite("Input", "2021-11-25", () => {
  const textbox = (page: Page) => page.getByRole("textbox", { name: "Date:" });
  const type = (page: Page) => textbox(page).pressSequentially("12/31/2022");
  test("renders a textbox", ({ page }) => expect(textbox(page)).toBeVisible());
  test("updates the calendar when a date is typed in", async ({ page }) => {
    await type(page);
    await expect(page.getByText("Selected: 2022-12-31")).toBeVisible();
    await expect(allSelected(page)).toHaveCount(1);
    await expect(allSelected(page)).toHaveText("31");
  });
  test("updates the input when a day is picked from the calendar", async ({ page }) => {
    await type(page);
    await expect(page.getByText("Selected: 2022-12-31")).toBeVisible();
    await expect(allSelected(page)).toHaveCount(1);
    await expect(allSelected(page)).toHaveText("31");
    await dateButton(page, "2022-12-30").click();
    await expect(textbox(page)).toHaveValue("12/30/2022");
  });
  test("clears the selected days when an invalid date is entered", async ({ page }) => {
    await textbox(page).pressSequentially("invalid date");
    await expect(allSelected(page)).toHaveCount(0);
  });
  test("updates the month when a date is typed in", async ({ page }) => {
    await type(page);
    await expect(page.getByText("December 2022")).toBeVisible();
  });
  test("reset the selected date when the field is emptied", async ({ page }) => {
    await type(page);
    await expect(allSelected(page)).toHaveCount(1);
    await textbox(page).clear();
    await expect(allSelected(page)).toHaveCount(0);
  });
});

suite("CustomSingle", "2021-11-25", () => {
  test.beforeEach(({ page }) => dateButton(page, "2021-11-25").click());
  test("when a day is clicked > the gridcell should appear as selected", ({ page }) => selected(page, ["2021-11-25"]));
  test("when a day is clicked > should update the footer", ({ page }) => expect(page.getByText("You selected 2021-11-25")).toBeVisible());
  test("when a day is clicked > when clicking the day again > should not appear as selected", async ({ page }) => {
    await selected(page, ["2021-11-25"]);
    await dateButton(page, "2021-11-25").click();
    await selected(page, ["2021-11-25"], false);
  });
  test("when a day is clicked > when clicking the day again > should update the footer", async ({ page }) => {
    await expect(page.getByText("You selected 2021-11-25")).toBeVisible();
    await dateButton(page, "2021-11-25").click();
    await expect(page.getByText("You selected 2021-11-25")).toHaveCount(0);
  });
});

suite("CustomMultiple", "2021-11-25", () => {
  const second = "when a day is clicked > when a second day is clicked > ";
  test.beforeEach(({ page }) => dateButton(page, "2021-11-01").click());
  test("when a day is clicked > should appear as selected", ({ page }) => selected(page, ["2021-11-01"]));
  test("when a day is clicked > should update the footer", ({ page }) => expect(page.getByText("You selected 1 days.")).toBeVisible());
  for (const [name, date] of [["first", "2021-11-01"], ["second", "2021-11-02"]] as const) {
    test(`${second}the ${name} day should appear as selected`, async ({ page }) => {
      await dateButton(page, "2021-11-02").click();
      await selected(page, [date]);
    });
  }
  test(`${second}should update the footer`, async ({ page }) => {
    await dateButton(page, "2021-11-02").click();
    await expect(page.getByText("You selected 2 days.")).toBeVisible();
  });
});

suite("CustomWeek", "2021-11-25", () => {
  const week = [0, 1, 2, 3, 4, 5, 6].map((count) => addDays("2021-11-21", count));
  test.beforeEach(({ page }) => dateButton(page, "2021-11-25").click());
  test("when a day is clicked > the whole week should appear selected", ({ page }) => selected(page, week));
  test("when a day is clicked > when clicking the day again > the whole week should not be selected", async ({ page }) => {
    await selected(page, week);
    await dateButton(page, "2021-11-25").click();
    await selected(page, week, false);
  });
});

suite("ModifiersCustom", "2021-11-25", () => {
  for (const [date, on] of [["2024-06-08", true], ["2024-06-09", true], ["2024-06-10", true], ["2024-06-01", false]] as const) {
    test(`${date} should ${on ? "" : "not "}have the booked style`, async ({ page }) => {
      if (on) await expect(gridcell(page, date)).toHaveClass(/\bbooked\b/);
      else await expect(gridcell(page, date)).not.toHaveClass(/\bbooked\b/);
    });
  }
});

suite("ModifiersToday", "2022-06-10", () => {
  test("when rendering a month that contains today > it should add the default class name for today", ({ page }) => expect(gridcell(page, "2022-06-10")).toHaveClass(/\brdp-today\b/));
  test('when rendering a month that contains today > it should have exactly one ".day_today" class', ({ page }) => expect(page.locator(".rdp-today")).toHaveCount(1));
  test("when the today date is clicked > should update the footer", async ({ page }) => {
    await dateButton(page, "2022-06-10").click();
    await expect(page.getByTestId("test")).toContainText("You clicked the today’s date");
  });
  test("when another date is clicked > should update the footer", async ({ page }) => {
    await dateButton(page, "2022-06-11").click();
    await expect(page.getByTestId("test")).toContainText("This is not the today’s date.");
  });
});

const october = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, at) => `2023-10-${String(from + at).padStart(2, "0")}`);
for (const [name, days, asked] of [
  ["KeptSingle", october(1, 1), "2023-10-09"],
  ["KeptMultiple", october(1, 2), ["2023-10-01", "2023-10-02", "2023-10-09"]],
  ["KeptRange", october(1, 5), { from: "2023-10-01", to: "2023-10-09" }],
] as const) {
  suite(name, "2023-10-20", () => {
    test("what the page selected stays when the page does not take the choice", async ({ page, calls }) => {
      await selected(page, [...days]);
      await dateButton(page, "2023-10-09").click();
      await expect.poll(() => calls("select")).toEqual([[asked]]);
      await selected(page, [...days]);
      await expect(allSelected(page)).toHaveCount(days.length);
    });
  });
}
