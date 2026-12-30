import { readFileSync } from "node:fs";
import type { Locator, Page } from "@playwright/test";
import { HtmlValidate } from "html-validate";
import { addDays, addMonths, formatDate } from "../../src/lib/dates";
import { labelsOf } from "../../src/lib/calendar-labels";
import { expect, test } from "./support";

type Visit = (path: string) => Promise<void>;

const day = (year: number, month: number, date = 1) => new Date(Date.UTC(year, month, date)).toISOString().slice(0, 10);
const previousButton = (page: Page, locale = "en-US") => page.getByRole("button", { name: labelsOf(locale).labelPrevious });
const nextButton = (page: Page, locale = "en-US") => page.getByRole("button", { name: labelsOf(locale).labelNext });
const grid = (page: Page, name?: string) => page.getByRole("grid", name ? { name, exact: true } : {});
const dateButton = (page: Page, date: string) => page.getByRole("button", { name: new RegExp(formatDate(date, "full")) });
const gridcell = (page: Page, date: string) => page.getByRole("gridcell").and(page.locator(`[data-day="${date}"]:not([data-outside])`));
const monthDropdown = (page: Page) => page.getByRole("combobox", { name: "Choose the Month" });
const yearDropdown = (page: Page) => page.getByRole("combobox", { name: "Choose the Year" });
const root = (page: Page) => page.getByTestId("test");
const selected = async (page: Page, dates: string[], on = true) => {
  for (const date of dates) {
    if (on) await expect(gridcell(page, date)).toHaveAttribute("aria-selected", "true");
    else await expect(gridcell(page, date)).not.toHaveAttribute("aria-selected");
  }
};
const tabs = async (page: Page, count: number) => {
  for (let left = count; left > 0; left -= 1) await page.keyboard.press("Tab");
};
const clicks = async (button: Locator, count: number) => {
  if (count > 20) test.slow();
  for (let left = count; left > 0; left -= 1) await button.click();
};

const suite = (name: string, today: string, body: () => void) =>
  test.describe(name, () => {
    test.beforeEach(({ page }) => page.clock.setFixedTime(new Date(`${today}T12:00:00`)));
    body();
  });
const opened = (path: string) => test.beforeEach(({ visit }: { visit: Visit }) => visit(`calendar/${path}`));

suite("DayPicker", "2024-02-04", () => {
  test("should render a date picker component", async ({ page, visit }) => {
    await visit("calendar/Plain");
    await expect(root(page)).toBeVisible();
  });
  test("render the navigation and month grids", async ({ page, visit }) => {
    await visit("calendar/Plain");
    await expect(page.getByRole("navigation")).toBeAttached();
    await expect(grid(page)).toBeVisible();
  });
  test("apply classnames and style according to props", async ({ page, visit }) => {
    await visit("calendar/Styled");
    await expect(root(page)).toHaveClass(/(^| )rdp-root( |$)/);
    await expect(root(page)).toHaveClass(/(^| )custom-class( |$)/);
    await expect(root(page)).toHaveCSS("color", "rgb(255, 0, 0)");
  });
  test.describe("when the date picker is focused", () => {
    test("focus the previous button", async ({ page, visit }) => {
      await visit("calendar/Plain");
      await page.keyboard.press("Tab");
      await expect(previousButton(page)).toBeFocused();
    });
    test("on RTL, focus the previous button", async ({ page, visit }) => {
      await visit("calendar/Rtl");
      await page.keyboard.press("Tab");
      await expect(previousButton(page, "ar-SA")).toBeFocused();
    });
  });
  test.describe("when the grid is focused", () => {
    test("should focus the today's date", async ({ page, visit }) => {
      await visit("calendar/Today");
      await tabs(page, 3);
      await expect(dateButton(page, "2024-02-04")).toBeFocused();
    });
    test("when the today’s date is disabled > should focus the first day of the month", async ({ page, visit }) => {
      await visit("calendar/TodayDisabled");
      await tabs(page, 3);
      await expect(dateButton(page, "2024-02-01")).toBeFocused();
    });
  });
  test("when a day is mouse entered > should call the event handler", async ({ page, visit, calls }) => {
    await visit("calendar/Hover");
    await dateButton(page, "2024-02-04").hover();
    await page.mouse.move(0, 0);
    expect(await calls("enter")).toContainEqual(["2024-02-04", true]);
    expect(await calls("leave")).toContainEqual(["2024-02-04", true]);
  });
  for (const [name, path] of [["when interactive", "Single"], ["when not interactive", "Plain"]] as const) {
    test(`${name} > render a valid HTML`, async ({ page, visit }) => {
      await visit(`calendar/${path}`);
      const report = await new HtmlValidate({ extends: ["html-validate:recommended"], rules: { "no-redundant-role": "off", "attribute-empty-style": "off" } }).validateString(await page.locator("main").innerHTML());
      expect(report.results.flatMap(({ messages }) => messages.map(({ ruleId, message }) => `${ruleId}: ${message}`))).toEqual([]);
    });
  }
  test.describe("when navLayout is set", () => {
    test.describe("when navLayout is set to 'around'", () => {
      opened("Around");
      test("renders navigation layout as 'around'", async ({ page }) => {
        await expect(root(page)).toHaveAttribute("data-nav-layout", "around");
      });
      test('render the "previous" button before the month caption', async ({ page }) => {
        await expect(previousButton(page).locator("xpath=following-sibling::*[1]")).toHaveText("February 2024");
      });
      test('render the "next" button before the month caption', async ({ page }) => {
        await expect(nextButton(page).locator("xpath=preceding-sibling::*[1]")).toHaveText("February 2024");
      });
    });
    test.describe("when navLayout is set to 'aft er'", () => {
      opened("After");
      test("renders navigation layout as 'after'", async ({ page }) => {
        await expect(root(page)).toHaveAttribute("data-nav-layout", "after");
      });
      test("render the navigation after the month caption", async ({ page }) => {
        await expect(page.getByRole("navigation").locator("xpath=preceding-sibling::*[1]")).toHaveText("February 2024");
      });
    });
  });
});

suite("useAnimation", "2025-02-10", () => {
  const all = (page: Page) => ({
    months: page.locator("[data-animated-month]"),
    captions: page.locator("[data-animated-caption]"),
    weekdays: page.locator("[data-animated-weekdays]"),
    weeks: page.locator("[data-animated-weeks]"),
    nav: page.locator("[data-animated-nav]"),
  });
  const count = async (page: Page, number: number) => {
    const { months, captions, weekdays, weeks } = all(page);
    for (const each of [months, captions, weekdays, weeks]) await expect(each).toHaveCount(number);
  };
  const end = (page: Page) => all(page).captions.first().dispatchEvent("animationend");
  const look = (name: string) => new RegExp(`(^| )rdp-${name}( |$)`);

  test("animate prop is falsy > should not render elements with data-animated-* attributes", async ({ page, visit }) => {
    await visit("calendar/Plain");
    await count(page, 0);
  });
  test("animate prop is true > should render elements with data-animated-* attributes", async ({ page, visit }) => {
    await visit("calendar/AnimatedTwo");
    await count(page, 2);
  });
  test("animate prop is true > should add dom snapshots for each month for animation", async ({ page, visit }) => {
    await visit("calendar/AnimatedTwo");
    await nextButton(page).click();
    await count(page, 4);
  });
  test.describe("animate prop is true", () => {
    opened("Animated");
    test("should continue animating the same exiting month if month changed during animation", async ({ page }) => {
      const { captions } = all(page);
      await nextButton(page).click();
      await expect(captions.nth(0)).toHaveText("February 2025");
      await expect(captions.nth(1)).toHaveText("March 2025");
      await nextButton(page).click();
      await expect(captions.nth(0)).toHaveText("February 2025");
      await expect(captions.nth(1)).toHaveText("April 2025");
    });
    test("should handle month changes during animation to correctly animate the next month change", async ({ page }) => {
      const { captions, weeks } = all(page);
      await nextButton(page).click();
      await nextButton(page).click();
      await count(page, 2);
      await end(page);
      await count(page, 1);
      await nextButton(page).click();
      await expect(captions.nth(0)).toHaveText("April 2025");
      await expect(captions.nth(1)).toHaveText("May 2025");
      await count(page, 2);
      await expect(captions.nth(0)).not.toHaveClass(look("caption_after_enter"));
      await expect(weeks.nth(0)).not.toHaveClass(look("weeks_after_enter"));
    });
    test("should apply the correct animation class when entering month is after the exiting month", async ({ page }) => {
      const { captions, weeks } = all(page);
      await nextButton(page).click();
      await expect(captions.nth(0)).toHaveClass(look("caption_before_exit"));
      await expect(captions.nth(1)).toHaveClass(look("caption_after_enter"));
      await expect(weeks.nth(0)).toHaveClass(look("weeks_before_exit"));
      await expect(weeks.nth(1)).toHaveClass(look("weeks_after_enter"));
    });
    test("should apply the correct animation class when entering month is before the exiting month", async ({ page }) => {
      const { captions, weeks } = all(page);
      await previousButton(page).click();
      await expect(captions.nth(0)).toHaveClass(look("caption_after_exit"));
      await expect(captions.nth(1)).toHaveClass(look("caption_before_enter"));
      await expect(weeks.nth(0)).toHaveClass(look("weeks_after_exit"));
      await expect(weeks.nth(1)).toHaveClass(look("weeks_before_enter"));
    });
    test("should clean up the exiting month after animation ends", async ({ page }) => {
      const { months, captions, weekdays, weeks, nav } = all(page);
      const calendar = page.locator('[data-slot="calendar"]');
      await nextButton(page).click();
      await expect(nav).toHaveCount(1);
      await count(page, 2);
      await expect(calendar).toHaveCSS("isolation", "isolate");
      await expect(nav).toHaveCSS("z-index", "1");
      await expect(months.nth(0)).toHaveCSS("position", "relative");
      await expect(months.nth(0)).toHaveCSS("overflow", "hidden");
      await expect(months.nth(1)).toHaveCSS("overflow", "hidden");
      await expect(months.nth(1)).toHaveCSS("pointer-events", "none");
      await expect(months.nth(1)).toHaveCSS("position", "absolute");
      await expect(months.nth(1)).toHaveAttribute("aria-hidden", "true");
      await expect(weekdays.nth(0)).toHaveCSS("opacity", "0");
      await expect(captions.nth(1)).toHaveClass(look("caption_after_enter"));
      await expect(weeks.nth(1)).toHaveClass(look("weeks_after_enter"));
      await end(page);
      await expect(nav).toHaveCount(1);
      await count(page, 1);
      await expect(calendar).not.toHaveCSS("isolation", "isolate");
      await expect(nav).not.toHaveCSS("z-index", "1");
      await expect(months).not.toHaveCSS("position", "relative");
      await expect(months).not.toHaveCSS("overflow", "hidden");
      await expect(captions).not.toHaveClass(look("caption_after_enter"));
      await expect(weeks).not.toHaveClass(look("weeks_after_enter"));
    });
  });
});

suite("ContainerAttributes", "2024-02-04", () => {
  opened("ContainerAttributes");
  for (const [name, value] of [["id", "testId"], ["title", "foo_title"], ["lang", "it"]] as const) {
    test(`should have the "${name}" attribute`, async ({ page }) => {
      await expect(root(page)).toHaveAttribute(name, value);
    });
  }
  test("should have the data set attribute", async ({ page }) => {
    await expect(root(page)).toHaveAttribute("data-test", "testData");
  });
});

suite("CustomDayButton", "2021-11-25", () => {
  opened("CustomDayButton");
  test("update the footer when a day is double clicked", async ({ page }) => {
    await dateButton(page, "2021-11-25").dblclick();
    await expect(page.getByText("2021-11-25")).toBeVisible();
  });
  test("update the footer when a day is single clicked", async ({ page }) => {
    await dateButton(page, "2021-11-01").click();
    await expect(page.getByText("Double click to select a date")).toBeVisible();
  });
});

suite("CustomDays", "2025-12-10", () => {
  opened("CustomDays");
  const cell = (page: Page, date: string) => page.locator(`td[data-day="${date}"]`);
  test("a day shows what the page writes beside its number, by its modifiers", async ({ page }) => {
    await expect(cell(page, "2025-12-06")).toHaveText("6$120");
    await expect(cell(page, "2025-12-08")).toHaveText("8$100");
    await expect(cell(page, "2025-11-30")).toHaveText("30");
    await expect(cell(page, "2025-12-08").locator("button > span")).toHaveCSS("font-size", "12px");
    await expect(cell(page, "2025-12-08").locator("b")).toHaveCSS("font-size", "14px");
  });
  test("the days follow the month", async ({ page }) => {
    await nextButton(page).click();
    await expect(cell(page, "2026-01-03")).toHaveText("3$120");
    await expect(cell(page, "2026-01-05")).toHaveText("5$100");
    await expect(cell(page, "2026-02-01")).toHaveText("1");
  });
  test("a day is chosen and reached by key as in a calendar of its own", async ({ page }) => {
    await dateButton(page, "2025-12-08").click();
    await page.keyboard.press("ArrowRight");
    await expect(dateButton(page, "2025-12-09")).toBeFocused();
    await page.keyboard.press("Enter");
    await selected(page, ["2025-12-08", "2025-12-09"]);
    await expect(dateButton(page, "2025-12-08")).toHaveAttribute("data-range-start", "true");
    await expect(dateButton(page, "2025-12-09")).toHaveAttribute("data-range-end", "true");
  });
});

suite("DayLook", "2025-12-10", () => {
  opened("DayLook");
  test("a class for the button of a day joins its look", async ({ page }) => {
    for (const at of [0, 1]) {
      const day = page.locator('td[data-day="2025-12-08"] button').nth(at);
      await expect(day).toHaveClass(/(^| )cn-calendar-day-button( |$)/);
      await expect(day).toHaveClass(/(^| )text-primary( |$)/);
      await expect(day).toHaveCSS("display", "flex");
    }
  });
});

suite("DefaultMonth", "2022-06-10", () => {
  opened("DefaultMonth");
  test("should display September 1979", async ({ page }) => {
    await expect(grid(page, "September 1979")).toBeVisible();
  });
});

suite("Disabled", "2022-06-10", () => {
  opened("Disabled");
  test("should not display the previous button", async ({ page }) => {
    await expect(page.getByRole("button", { name: "Previous month", exact: true })).toHaveCount(0);
    await expect(previousButton(page)).toHaveAttribute("aria-disabled", "true");
    await expect(nextButton(page)).toHaveAttribute("aria-disabled", "true");
  });
  for (const [which, key] of [["first", "Arrow Left"], ["last", "Arrow Right"]] as const) {
    test(`when the ${which} day is focused > when the ${key} is pressed > should still display the same month`, async ({ page }) => {
      await page.keyboard.press("Tab");
      await page.keyboard.press(key.replace(" ", ""));
      await expect(grid(page, "June 2022")).toBeVisible();
    });
  }
});

suite("DisabledSelectedDate", "2025-03-08", () => {
  opened("DisabledSelectedDate");
  test("selected days should render with 'selected' modifier when disabled", async ({ page }) => {
    for (const [date, on] of [[7, false], [8, true], [9, true], [10, true], [11, true], [12, false]] as const) {
      const cell = expect(gridcell(page, day(2025, 2, date)));
      await (on ? cell : cell.not).toHaveClass(/(^| )rdp-selected( |$)/);
      await (on ? cell : cell.not).toHaveCSS("background-color", "rgb(255, 0, 0)");
    }
  });
});

suite("Dropdown", "2015-07-01", () => {
  opened("Dropdown");
  const option = (page: Page, name: string) => monthDropdown(page).locator("option").getByText(name, { exact: true });
  test("should display the month dropdown", async ({ page }) => {
    await expect(monthDropdown(page)).toBeAttached();
  });
  test("should display the year dropdown", async ({ page }) => {
    await expect(yearDropdown(page)).toBeAttached();
  });
  test("should disable the months before startMonth", async ({ page }) => {
    for (const month of ["January", "February", "March", "April", "May", "June"]) await expect(option(page, month)).toBeDisabled();
    await expect(option(page, "July")).toBeEnabled();
  });
  test("should disable the months after endMonth", async ({ page }) => {
    await yearDropdown(page).selectOption("2025");
    for (const month of ["November", "December"]) await expect(option(page, month)).toBeDisabled();
    await expect(option(page, "October")).toBeEnabled();
  });
  test("when choosing a month > should display the month", async ({ page }) => {
    await monthDropdown(page).selectOption("December");
    await expect(grid(page)).toHaveAccessibleName("December 2024");
  });
  test("when choosing a year > should display the year", async ({ page }) => {
    await yearDropdown(page).selectOption("2025");
    await expect(grid(page)).toHaveAccessibleName("July 2025");
  });
  test("when choosing a year > should display the first available month when selecting a month before startMonth", async ({ page }) => {
    await yearDropdown(page).selectOption("2025");
    await monthDropdown(page).selectOption("January");
    await expect(grid(page)).toHaveAccessibleName("January 2025");
    await yearDropdown(page).selectOption("2024");
    await expect(grid(page)).toHaveAccessibleName("July 2024");
  });
  test("when choosing a year > should display the last available month when selecting a month after endMonth", async ({ page }) => {
    await monthDropdown(page).selectOption("December");
    await yearDropdown(page).selectOption("2025");
    await expect(grid(page)).toHaveAccessibleName("October 2025");
  });
  test("when choosing a disabled month > should display the first available month", async ({ page }) => {
    await monthDropdown(page).evaluate((select: HTMLSelectElement) => {
      const february = [...select.options].find(({ text }) => text === "February") as HTMLOptionElement;
      february.disabled = false;
      select.value = february.value;
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await expect(grid(page)).toHaveAccessibleName("July 2024");
  });
});

suite("DropdownMonths", "2015-12-01", () => {
  opened("DropdownMonths");
  test("should display the month dropdown", async ({ page }) => {
    await expect(monthDropdown(page)).toBeAttached();
    await expect(yearDropdown(page)).toHaveCount(0);
  });
  test("should allow all months", async ({ page }) => {
    await expect(grid(page)).toHaveAccessibleName("December 2015");
    await nextButton(page).click();
    await expect(grid(page)).toHaveAccessibleName("January 2016");
  });
});

suite("DropdownMultipleMonths", "2023-10-16", () => {
  opened("DropdownMultipleMonths");
  test("when choosing a month from the first dropdown > should display the month in the first dropdown", async ({ page }) => {
    await monthDropdown(page).nth(0).selectOption("January");
    await expect(grid(page, "January 2024")).toBeVisible();
    await expect(grid(page).nth(0)).toHaveAccessibleName("January 2024");
  });
  test("when choosing a month from the third dropdown > should display the month selected the third dropdown", async ({ page }) => {
    await monthDropdown(page).nth(2).selectOption("October");
    await expect(grid(page, "October 2024")).toBeVisible();
    await expect(grid(page).nth(2)).toHaveAccessibleName("October 2024");
  });
});

suite("FixedWeeks", "2021-11-25", () => {
  opened("FixedWeeks");
  test("should render 7 rows", async ({ page }) => {
    await expect(page.locator("tr:not([hidden])")).toHaveCount(7);
  });
});

suite("FocusRecursive", "2022-06-10", () => {
  opened("FocusRecursive");
  test("the first selected day should have focus", async ({ page }) => {
    await tabs(page, 3);
    for (let times = 0; times < 4; times += 1) await page.keyboard.press("ArrowDown");
    await expect(dateButton(page, "2022-06-22")).toBeFocused();
  });
});

suite("FocusedDisabledNav", "2024-06-15", () => {
  opened("FocusedDisabledNav");
  test("FocusedDisabledNav > should not focus the aria-disabled navigation button", async ({ page }) => {
    await page.keyboard.press("Tab");
    await expect(previousButton(page)).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(nextButton(page)).not.toBeFocused();
    await expect(dateButton(page, "2024-06-15")).toBeFocused();
  });
  test("FocusedDisabledNav > should keep focus on the disabled navigation button", async ({ page }) => {
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(previousButton(page)).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(nextButton(page)).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(nextButton(page)).toBeFocused();
    await expect(nextButton(page)).toHaveAttribute("aria-disabled", "true");
    expect(await nextButton(page).evaluate((button: HTMLButtonElement) => button.disabled)).toBe(false);
    await expect(dateButton(page, "2024-06-15")).not.toBeFocused();
  });
});

for (const [name, months, kind] of [["FromToMonth", 5, ""], ["FromToYear", 35, " month"]] as const) {
  suite(name, "2025-11-25", () => {
    opened(name);
    test(`the previous${kind} button should be disabled`, async ({ page }) => {
      await expect(previousButton(page)).toHaveAttribute("aria-disabled", "true");
    });
    test(name === "FromToMonth" ? "the next button should be enabled" : "the next month button should not be disabled", async ({ page }) => {
      await expect(nextButton(page)).not.toHaveAttribute("aria-disabled");
    });
    test(`when navigating to the last month > the previous${kind} button should not be disabled`, async ({ page }) => {
      await clicks(nextButton(page), months);
      await expect(previousButton(page)).not.toHaveAttribute("aria-disabled");
    });
    test(`when navigating to the last month > the next${kind} button should be disabled`, async ({ page }) => {
      await clicks(nextButton(page), months - 1);
      await expect(nextButton(page)).not.toHaveAttribute("aria-disabled");
      await nextButton(page).click();
      await expect(nextButton(page)).toHaveAttribute("aria-disabled", "true");
    });
  });
}

suite("InvalidMonth", "2024-06-15", () => {
  opened("InvalidMonth");
  test("should display calendar in a valid month when month prop is invalid", async ({ page }) => {
    await expect(grid(page)).toHaveAccessibleName("July 2024");
  });
});

suite("Keyboard", "2022-06-10", () => {
  type Step = [keys: string, press: string, checks: [name: string, month: string | null, focus: string | null][]];
  const first = "2022-06-01";
  const last = "2022-06-30";
  const run = (path: string, from: string, prefix: string, steps: Step[]) => {
    for (const [name, press, checks] of steps) {
      for (const [check, month, focus] of checks) {
        test(`${prefix} > when ${name} pressed > ${check}`, async ({ page, visit }) => {
          await visit(`calendar/${path}`);
          await dateButton(page, from).focus();
          await page.keyboard.press(press);
          if (month) await expect(grid(page, month)).toBeVisible();
          if (focus) await expect(dateButton(page, focus)).toBeFocused();
        });
      }
    }
  };
  const back = (date: string, month: string | null, name = "previous"): [string, string | null, string | null][] =>
    month ? [[`should display the ${name === "previous" ? "previous" : "next"} month`, month, null], [`should focus the ${name} day`, null, date]] : [[`should focus the ${name} day`, null, date]];

  for (const dir of ["ltr", "rtl"] as const) {
    const path = dir === "ltr" ? "Keyboard" : "KeyboardRtl";
    const [left, right] = dir === "ltr" ? (["ArrowLeft", "ArrowRight"] as const) : (["ArrowRight", "ArrowLeft"] as const);
    const named = (key: string) => `the ${key.replace("w", "w ")} is`;
    const prefix = `when text direction is ${dir}`;
    test.describe(prefix, () => {
      test("when clicking the previous month button > should display the previous month", async ({ page, visit }) => {
        await visit(`calendar/${path}`);
        await previousButton(page).click();
        await expect(grid(page, "May 2022")).toBeVisible();
      });
      test("when clicking the next month button > should display the next month", async ({ page, visit }) => {
        await visit(`calendar/${path}`);
        await nextButton(page).click();
        await expect(grid(page, "July 2022")).toBeVisible();
      });
      test("when the first day is focused > the day button should be focused", async ({ page, visit }) => {
        await visit(`calendar/${path}`);
        await dateButton(page, first).focus();
        await expect(dateButton(page, first)).toBeFocused();
      });
      run(path, first, "when the first day is focused", [
        [named(left), left, back("2022-05-31", "May 2022")],
        [named(right), right, back("2022-06-02", null, "next")],
        ["the Arrow Up is", "ArrowUp", [["should display the previous month", "May 2022", null], ["should focus the day in the previous week", null, "2022-05-25"]]],
        ["the Arrow Down is", "ArrowDown", [["should display the same month", "June 2022", null], ["should focus the day in the next week", null, "2022-06-08"]]],
        ["Page Up is", "PageUp", [["should display the previous month", "May 2022", null], ["should focus the day in the previous month", null, "2022-05-01"]]],
        ["Page Down is", "PageDown", [["should display the next month", "July 2022", null], ["should focus the day in the next month", null, "2022-07-01"]]],
        ["Shift + Page Up is", "Shift+PageUp", [["should display the previous year", "June 2021", null], ["should focus the day in the previous year", null, "2021-06-01"]]],
        ["Shift + Page Down is", "Shift+PageDown", [["should display the next year", "June 2023", null], ["should focus the day in the next yeaer", null, "2023-06-01"]]],
        ["Home is", "Home", [["should focus the start of the week", null, "2022-05-29"]]],
        ["End is", "End", [["should focus the end of the week", null, "2022-06-04"]]],
      ]);
      run(path, last, "when the last day is focused", [
        [named(right), right, back("2022-07-01", "July 2022", "next")],
        [named(left), left, dir === "ltr" ? [["should display the same month", "June 2022", null], ["should focus the previous day", null, "2022-06-29"]] : [["should focus the previous day", null, "2022-06-29"]]],
        ["the Arrow Up is", "ArrowUp", [["should display the same month", "June 2022", null], ["should focus the day in the previous week", null, "2022-06-23"]]],
        ["the Arrow Down is", "ArrowDown", [["should display the next month", "July 2022", null], ["should focus the day in the next week", null, "2022-07-07"]]],
      ]);
    });
  }
  run("KeyboardMonday", "2022-06-10", "when week is set to start on a Monday", [
    ["Home is", "Home", [["should focus the start of the week being Monday", null, "2022-06-06"]]],
    ["End is", "End", [["should focus the end of the week being Sunday", null, "2022-06-12"]]],
  ]);
});

suite("ModifiersClassnames", "2021-11-25", () => {
  opened("ModifiersClassnames");
  for (const date of [8, 9, 11]) {
    test(`the day ${day(2021, 5, date)} should have the \`my-booked-class\` class`, async ({ page }) => {
      await expect(gridcell(page, day(2021, 5, date))).toHaveClass(/(^| )my-booked-class( |$)/);
      await expect(gridcell(page, "2021-06-10")).not.toHaveClass(/my-booked-class/);
    });
  }
});

suite("ModifiersDisabled", "2024-07-22", () => {
  opened("ModifiersDisabled");
  for (const date of [6, 13, 20, 27]) {
    test(`the day ${day(2024, 6, date)} should be disabled`, async ({ page }) => {
      await expect(dateButton(page, day(2024, 6, date))).toBeDisabled();
    });
  }
});

suite("ModifiersHidden", "2021-11-25", () => {
  opened("ModifiersHidden");
  for (const date of [10, 20, 11]) {
    test(`the day ${day(2022, 5, date)} should be hidden`, async ({ page }) => {
      await expect(page.getByRole("gridcell", { name: formatDate(day(2022, 5, date), "full") })).toHaveCount(0);
      await expect(page.getByText(`${date}`, { exact: true }).filter({ visible: true })).toHaveCount(0);
      await expect(page.getByRole("gridcell", { name: formatDate("2022-06-12", "full") })).toBeVisible();
    });
  }
});

suite("ModifiersStyle", "2021-11-25", () => {
  opened("ModifiersStyle");
  for (const date of [23, 24]) {
    test(`The day ${day(2021, 5, date)} should have the proper inline style`, async ({ page }) => {
      await expect(gridcell(page, day(2021, 5, date))).toHaveCSS("font-weight", "900");
      await expect(gridcell(page, day(2021, 5, date))).toHaveCSS("color", "rgb(144, 238, 144)");
    });
  }
});

suite("Multiple", "2021-11-25", () => {
  opened("Multiple");
  test.beforeEach(({ page }) => dateButton(page, "2021-11-01").click());
  test("when a day is clicked > should appear as selected", ({ page }) => selected(page, ["2021-11-01"]));
  test("when a day is clicked > when the same day is clicked again > should appear as not selected", async ({ page }) => {
    await selected(page, ["2021-11-01"]);
    await dateButton(page, "2021-11-01").click();
    await selected(page, ["2021-11-01"], false);
  });
  for (const [which, date] of [["first", "2021-11-01"], ["second", "2021-11-02"]] as const) {
    test(`when a day is clicked > when a second day is clicked > the ${which} day should appear as selected`, async ({ page }) => {
      await dateButton(page, "2021-11-02").click();
      await selected(page, [date]);
    });
  }
});

suite("MultipleMinMax", "2021-11-10", () => {
  opened("MultipleMinMax");
  const days = [1, 2, 3, 4, 5].map((count) => addDays("2021-11-10", count)) as [string, string, string, string, string];
  const press = async (page: Page, dates: string[]) => {
    for (const date of dates) await dateButton(page, date).click();
  };
  test("when a day is clicked > should appear as selected", async ({ page }) => {
    await press(page, [days[0]]);
    await selected(page, [days[0]]);
  });
  test("when a day is clicked > when a second day is clicked > both days should appear as selected", async ({ page }) => {
    await press(page, [days[0], days[1]]);
    await selected(page, [days[0], days[1]]);
  });
  test("when a day is clicked > when a second day is clicked > when clicked again > both days should still appear as selected", async ({ page }) => {
    await press(page, [days[0]]);
    await selected(page, ["2021-11-10", days[0]]);
    await dateButton(page, days[0]).click();
    await selected(page, ["2021-11-10", days[0]]);
  });
  test("when the days up to the most are clicked > they appear as selected and no other day does", async ({ page }) => {
    await press(page, [days[1], days[2], days[3]]);
    await selected(page, ["2021-11-10", days[0], days[1], days[2], days[3]]);
    await selected(page, [days[4]], false);
  });
});

suite("MultipleMonths", "2023-12-03", () => {
  opened("MultipleMonths");
  test("should render 2 grids", ({ page }) => expect(grid(page)).toHaveCount(2));
  test("the first grid should be November", ({ page }) => expect(grid(page).nth(0)).toHaveAccessibleName("December 2023"));
  test("the second grid should be December", ({ page }) => expect(grid(page).nth(1)).toHaveAccessibleName("January 2024"));
  test("when the previous month button is clicked > the first month should be October", async ({ page }) => {
    await previousButton(page).click();
    await expect(grid(page).nth(0)).toHaveAccessibleName("November 2023");
  });
  test("when the previous month button is clicked > the first month should be November", async ({ page }) => {
    await previousButton(page).click();
    await expect(grid(page).nth(1)).toHaveAccessibleName("December 2023");
  });
});

suite("MultipleMonthsPaged", "2021-11-25", () => {
  opened("MultipleMonthsPaged");
  test("when rendering November 2021 > should render 2 grids", ({ page }) => expect(grid(page)).toHaveCount(2));
  test("when rendering November 2021 > the first grid should be November", ({ page }) => expect(grid(page).nth(0)).toHaveAccessibleName("November 2021"));
  test("when rendering November 2021 > the second grid should be December", ({ page }) => expect(grid(page).nth(1)).toHaveAccessibleName("December 2021"));
  test("when rendering November 2021 > when the previous month button is clicked > the first month should be September", async ({ page }) => {
    await previousButton(page).click();
    await expect(grid(page).nth(0)).toHaveAccessibleName("September 2021");
  });
  test("when rendering November 2021 > when the previous month button is clicked > the last month should be October", async ({ page }) => {
    await previousButton(page).click();
    await expect(grid(page).nth(1)).toHaveAccessibleName("October 2021");
  });
});

suite("Numerals", "2025-11-25", () => {
  opened("Numerals");
  test("should use Devanagari numerals", ({ page }) => expect(grid(page)).toContainText("२५"));
});

suite("OutsideDays", "2021-11-25", () => {
  opened("OutsideDays");
  test("when displaying a month with outside days > should display the outside day", async ({ page }) => {
    await expect(page.getByRole("gridcell", { name: "Sunday, October 31st, 2021" })).toBeVisible();
  });
});

suite("Persian", "2024-12-22", () => {
  opened("Persian");
  test("should render دی 1403", ({ page }) => expect(grid(page, "دی ۱۴۰۳")).toBeVisible());
});

suite("PersianEn", "2025-03-22", () => {
  opened("PersianEn");
  test("should render Farvardin 1404", ({ page }) => expect(grid(page, "Farvardin 1404")).toBeVisible());
  test("should render 6 rows", ({ page }) => expect(page.locator("tbody tr:not([hidden])")).toHaveCount(6));
});

suite("Range", "2024-01-01", () => {
  opened("Range");
  const days = [1, 2, 3, 4].map((count) => addDays("2020-06-15", count)) as [string, string, string, string];
  for (const date of days) test(`${date} should be selected`, ({ page }) => selected(page, [date]));
  for (const [date, on] of [[days[0], true], [days[1], true], [days[2], true], [days[3], false], ["2020-06-20", false]] as const) {
    test(`when a day in the range is clicked > ${date} should ${on ? "" : "not "}be selected`, async ({ page }) => {
      await dateButton(page, days[2]).click();
      await selected(page, [date], on);
    });
  }
  test("when a day in the range is clicked > when the day is clicked again > only that day should be selected", async ({ page }) => {
    await dateButton(page, days[2]).click();
    await dateButton(page, days[2]).click();
    await expect(page.locator("td[aria-selected]")).toHaveCount(1);
    await selected(page, [days[2]]);
  });
  test("when a day in the range is clicked > when the day is clicked again > when a day in the range is clicked again > no day should be selected", async ({ page }) => {
    await clicks(dateButton(page, days[2]), 3);
    await expect(page.locator("td[aria-selected]")).toHaveCount(0);
  });
});

suite("Range in the tree", "2024-01-01", () => {
  opened("Range");
  const tree = (page: Page) => expect(page.locator("#test"));
  test("should match the snapshot", async ({ page }) => {
    await tree(page).toMatchAriaSnapshot({ name: "range.aria.yml" });
  });
  test("should match the snapshot once no day is selected", async ({ page }) => {
    await clicks(dateButton(page, "2020-06-18"), 3);
    await page.locator("#test").evaluate(() => (document.activeElement as HTMLElement).blur());
    await tree(page).toMatchAriaSnapshot({ name: "range-none.aria.yml" });
  });
});

suite("RangeMinMax", "2022-09-12", () => {
  opened("RangeMinMax");
  test("when a day is clicked > should be selected", async ({ page }) => {
    await dateButton(page, "2022-09-13").click();
    await selected(page, ["2022-09-13"]);
  });
  test("when a day is clicked > when the day after min is clicked > a range should be selected", async ({ page }) => {
    await dateButton(page, "2022-09-13").click();
    await dateButton(page, "2022-09-17").click();
    await selected(page, ["2022-09-13", "2022-09-14", "2022-09-15", "2022-09-16", "2022-09-17"]);
  });
});

suite("Rtl", "2021-11-25", () => {
  opened("Rtl");
  test("should have the rtl dir attribute", ({ page }) => expect(page.locator('[data-slot="calendar"]')).toHaveAttribute("dir", "rtl"));
  test("when clicking the next month button > should display the next month", async ({ page }) => {
    await nextButton(page, "ar-SA").click();
    await expect(grid(page)).toHaveAccessibleName("ديسمبر 2021");
  });
  test("when clicking the previous month button > should display the previous month", async ({ page }) => {
    await previousButton(page, "ar-SA").click();
    await expect(grid(page)).toHaveAccessibleName("أكتوبر 2021");
  });
});

suite("Single", "2021-11-25", () => {
  opened("Single");
  test.beforeEach(({ page }) => dateButton(page, "2021-11-01").click());
  test("when a day is clicked > should appear as selected", async ({ page }) => {
    await selected(page, ["2021-11-01"]);
    await expect(dateButton(page, "2021-11-01")).toBeFocused();
    await expect(gridcell(page, "2021-11-01")).toHaveClass(/(^| )rdp-selected( |$)/);
  });
  test("when a day is clicked > when the day is clicked again > should not appear as selected", async ({ page }) => {
    await selected(page, ["2021-11-01"]);
    await dateButton(page, "2021-11-01").click();
    await selected(page, ["2021-11-01"], false);
  });
});

suite("SingleRequired", "2021-11-25", () => {
  opened("SingleRequired");
  test("when a day is clicked > should appear as selected", async ({ page }) => {
    await dateButton(page, "2021-11-25").click();
    await selected(page, ["2021-11-25"]);
  });
  test("when a day is clicked > when the day is clicked again > should appear as selected", async ({ page }) => {
    await clicks(dateButton(page, "2021-11-25"), 2);
    await selected(page, ["2021-11-25"]);
  });
});

suite("Spanish", "2021-11-25", () => {
  opened("Spanish");
  test("should localize the caption in Spanish", ({ page }) => expect(grid(page)).toHaveAccessibleName("noviembre 2021"));
});

suite("SpanishWeekStartsOn", "2021-11-25", () => {
  opened("SpanishWeekStartsOn");
  test('should have "domingo" as first day of week', ({ page }) => expect(page.locator("th").first()).toHaveAttribute("aria-label", "domingo"));
});

suite("TestCase2511", "2021-11-25", () => {
  opened("Australian");
  test("first weekday is Monday", ({ page }) => expect(page.locator("th").first()).toHaveAttribute("aria-label", "Monday"));
});

suite("Start", "2021-11-25", () => {
  opened("Start");
  for (const [name, button] of [["next month button", nextButton], ["previous month buttons", previousButton]] as const) {
    test(`should display the ${name}`, async ({ page }) => {
      await expect(button(page)).toBeVisible();
      await expect(button(page)).not.toHaveAttribute("aria-disabled");
      await expect(button(page)).not.toHaveAttribute("disabled");
    });
  }
  test("when a day is clicked > should appear as selected", async ({ page }) => {
    await dateButton(page, "2021-11-01").click();
    await selected(page, ["2021-11-01"]);
  });
});

suite("StartEndMonths", "2021-11-25", () => {
  opened("StartEndMonths");
  test("the first month should be January 2024", async ({ page }) => {
    await expect(grid(page, "January 2024")).toBeVisible();
    await expect(page.getByRole("gridcell", { name: "Wednesday, January 31st, 2024" })).toBeVisible();
  });
  test("when navigating to the last month > the last month should be December 2025", async ({ page }) => {
    await clicks(nextButton(page), 23);
    await nextButton(page).click({ force: true });
    await expect(grid(page, "December 2025")).toBeVisible();
    await expect(page.getByRole("gridcell", { name: "Wednesday, December 31st, 2025" })).toBeVisible();
  });
});

suite("StylingCss", "2021-11-25", () => {
  opened("StylingCss");
  test("the caption should use the custom class name", ({ page }) => expect(page.locator(".caption_aqua").first()).toHaveText("November 2021"));
});

suite("StylingCssModules", "2021-11-25", () => {
  opened("StylingCssModules");
  test("should match the snapshot", async ({ page }) => {
    const outline = await page.locator('[data-slot="calendar"]').evaluate((root) => {
      const line = (element: Element, depth: number): string[] => [
        `${"  ".repeat(depth)}${element.localName} ${(element.getAttribute("class") ?? "").split(" ").filter((name) => name.startsWith("module_")).join(" ")}`.trimEnd(),
        ...(element.localName === "svg" ? [] : [...element.children].flatMap((child) => line(child, depth + 1))),
      ];
      return line(root, 0).join("\n");
    });
    expect(outline).toBe(readFileSync(new URL("calendar.test.ts-snapshots/css-modules.txt", import.meta.url), "utf8").trimEnd());
  });
});

suite("StylingInline", "2021-11-25", () => {
  opened("StylingInline");
  test("the caption should apply the custom style", ({ page }) => expect(page.getByRole("status").locator("..")).toHaveCSS("color", "rgb(255, 0, 0)"));
});

suite("TestCase2047", "2024-06-15", () => {
  opened("TestCase2047");
  test("disabled date renders with selected modifier", ({ page }) => selected(page, ["2024-06-10"]));
  test("when the calendar is focused > the disabled day should not have focused modifier", async ({ page }) => {
    await dateButton(page, "2024-06-10").click({ force: true });
    await expect(gridcell(page, "2024-06-10")).not.toHaveClass(/rdp-focused/);
    await selected(page, ["2024-06-10"]);
  });
});

suite("TestCase2389", "2024-09-06", () => {
  opened("TestCase2389");
  test.beforeEach(({ page }) => nextButton(page).click());
  test("when moving to the next month > should display the next month", ({ page }) => expect(grid(page, "October 2024")).toBeVisible());
  test("when moving to the next month > when clicking a day button > should select the day", async ({ page }) => {
    await dateButton(page, "2024-10-10").click();
    await selected(page, ["2024-10-10"]);
  });
  test("when moving to the next month > when clicking a day button > should still display the next month", async ({ page }) => {
    await dateButton(page, "2024-10-10").click();
    await selected(page, ["2024-10-10"]);
    await expect(grid(page, "October 2024")).toBeVisible();
  });
});

suite("TestCase2585", "2024-09-06", () => {
  opened("TestCase2585");
  test("should render 42*12 days", ({ page }) => expect(page.locator("tr:not([hidden]) > td[role=gridcell]")).toHaveCount(42 * 12));
});

suite("Testcase1567", "2022-09-06", () => {
  opened("TestCase1567");
  test("the button should have focus", async ({ page }) => {
    await tabs(page, 4);
    await expect(page.getByRole("button", { name: "I should be focusable" })).toBeFocused();
  });
});

suite("Weeknumber", "2021-11-25", () => {
  opened("Weeknumber");
  test("when displaying November 2021 > should display the 45th week number", ({ page }) => expect(page.getByRole("rowheader", { name: "Week 45", exact: true })).toBeVisible());
});

suite("WeeknumberCustom", "2021-01-01", () => {
  opened("WeeknumberCustom");
  test("should display the 1st week (even if December)", async ({ page }) => {
    await expect(page.getByRole("rowheader", { name: "W1", exact: true })).toBeVisible();
    await expect(page.getByRole("rowheader", { name: "W1", exact: true })).toHaveText("W01");
  });
});

test.describe("today", () => {
  test("is the day of the visitor and not of the build", async ({ page, visit }) => {
    for (const today of ["2031-05-14", "2032-02-29"]) {
      await page.clock.setFixedTime(new Date(`${today}T23:30:00`));
      await visit("calendar/Single");
      await expect(grid(page)).toHaveAccessibleName(formatDate(today, { month: "long", year: "numeric" }));
      await expect(page.locator("[data-today]")).toHaveCount(1);
      await expect(gridcell(page, today)).toHaveAttribute("data-today", "true");
      await expect(page.locator('[data-slot="calendar"]')).not.toHaveAttribute("data-pending");
    }
  });
  test("a month of the build is never shown before it", async ({ page }) => {
    await page.route("**/*.js", (route) => route.abort());
    await page.goto("/calendar/Single/");
    await expect(page.locator('[data-slot="calendar"]')).toHaveAttribute("data-pending", "");
    await expect(page.getByRole("status")).toBeHidden();
    await expect(page.locator("[data-today]")).toHaveCount(0);
  });
  test("without script the month of the build is shown and no day is called today", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/calendar/Single/");
    await expect(grid(page)).toBeVisible();
    await expect(page.locator("[data-today]")).toHaveCount(0);
    await context.close();
  });
});

test.describe("size", () => {
  test("a calendar keeps its width when it turns", async ({ page, visit }) => {
    await page.clock.setFixedTime(new Date("2024-06-10T12:00:00"));
    await visit("calendar/Single");
    const width = async () => (await page.locator('[data-slot="calendar"]').boundingBox())?.width;
    const before = await width();
    for (let month = addMonths("2024-06-01", 1); month < "2024-10-01"; month = addMonths(month, 1)) {
      await nextButton(page).click();
      await expect(grid(page)).toHaveAccessibleName(formatDate(month, { month: "long", year: "numeric" }));
      expect(await width()).toBe(before);
    }
  });
});

suite("Dropdown at the end of the year", "2026-12-29", () => {
  opened("Caption");
  test("days after the last month to choose are hidden", async ({ page }) => {
    await expect(gridcell(page, "2026-12-31")).toBeVisible();
    await expect(page.locator('[data-day="2027-01-01"]').first()).toHaveAttribute("data-hidden", "true");
  });
});

suite("Controlled", "2022-06-10", () => {
  opened("Controlled");
  const todayButton = (page: Page) => page.getByRole("button", { name: "Go to Today" });
  test('when the "Today" button is clicked > the button should be disabled', async ({ page }) => {
    await todayButton(page).click();
    await expect(todayButton(page)).toBeDisabled();
  });
  test('when the "Today" button is clicked > should display the current month', async ({ page }) => {
    await expect(grid(page)).toHaveAccessibleName("July 2022");
    await todayButton(page).click();
    await expect(grid(page)).toHaveAccessibleName("June 2022");
  });
});

suite("MonthChanged", "2023-01-10", () => {
  opened("MonthChanged");
  test("when the `month` is changed programmatically > should update the calendar to reflect the new month", async ({ page }) => {
    await expect(grid(page, "January 2023")).toBeVisible();
    await page.getByRole("button", { name: "February", exact: true }).click();
    await expect(grid(page, "February 2023")).toBeVisible();
  });
  test("a month that is given stays when the page does not follow a turn", async ({ page }) => {
    await nextButton(page).click();
    await expect(grid(page, "January 2023")).toBeVisible();
  });
});

suite("Notes", "2025-12-10", () => {
  opened("Notes");
  const cell = (page: Page, date: string) => page.locator(`td[data-day="${date}"]`);
  test("a day shows the first note that matches under its number", async ({ page }) => {
    await expect(cell(page, "2025-12-25")).toHaveText("25Closed");
    await expect(cell(page, "2025-12-06")).toHaveText("6$120");
    await expect(cell(page, "2025-12-08")).toHaveText("8$100");
  });
  test("a day without a note and a day outside show the number only", async ({ page }) => {
    await expect(cell(page, "2025-12-05").locator("span")).toBeHidden();
    await expect(cell(page, "2025-11-30")).toHaveText("30");
  });
  test("only the note is small, and the number looks like that of a calendar without notes", async ({ page }) => {
    const day = cell(page, "2025-12-08");
    await expect(day.locator("span")).toHaveCSS("font-size", "12px");
    await expect(day.locator("span")).toHaveCSS("opacity", "0.7");
    await expect(day.locator("b")).toHaveCSS("font-weight", "400");
    await expect(day.locator("b")).toHaveCSS("opacity", "1");
  });
  test("the notes follow the month", async ({ page }) => {
    await nextButton(page).click();
    await expect(cell(page, "2026-01-03")).toHaveText("3$120");
    await expect(cell(page, "2026-01-25")).toHaveText("25$120");
  });
});

suite("RangeShiftKey", "2021-11-25", () => {
  opened("RangeShiftKey");
  test.beforeEach(({ page }) => dateButton(page, "2021-11-11").click());
  test("the 11th day should have aria-selected true", ({ page }) => selected(page, ["2021-11-11"]));
  test.describe("when clicking on the 13th", () => {
    test.beforeEach(({ page }) => dateButton(page, "2021-11-13").click());
    test("the 11th day should still have aria-selected true", ({ page }) => selected(page, ["2021-11-11"]));
    test("the 13th day should not have aria-selected", ({ page }) => selected(page, ["2021-11-13"], false));
  });
  test("when pressing the Shift key, the 13th day should have aria-selected true", async ({ page }) => {
    await dateButton(page, "2021-11-13").click({ modifiers: ["Shift"] });
    await selected(page, ["2021-11-11", "2021-11-12", "2021-11-13"]);
  });
});

suite("CustomDropdown", "2015-07-01", () => {
  opened("CustomDropdown");
  test("should display the month dropdown", ({ page }) => expect(monthDropdown(page)).toBeVisible());
  test("should display the year dropdown", ({ page }) => expect(yearDropdown(page)).toBeVisible());
  test("change month", async ({ page }) => {
    await expect(grid(page, "July 2015")).toBeVisible();
    await yearDropdown(page).selectOption("2000");
    await monthDropdown(page).selectOption({ label: "Dec" });
    await expect(grid(page, "December 2000")).toBeVisible();
  });
});

suite("Formatters", "2021-11-25", () => {
  test("should display the autumn emoji", async ({ page, visit }) => {
    await visit("calendar/FormattedCaption");
    await expect(page.getByText("\u{1f342} November")).toBeVisible();
    for (const _ of [1, 2]) await nextButton(page).click();
    await expect(page.getByText("\u26c4\ufe0f January")).toBeVisible();
  });
  test("a month name of the page names the grid", async ({ page, visit }) => {
    await visit("calendar/OwnMonthName");
    await expect(grid(page, "bar 2024")).toBeVisible();
  });
  test("a function writes the days, weekdays, week numbers, months and years, also after a turn", async ({ page, visit }) => {
    await visit("calendar/WrittenParts");
    const cell = (date: string) => page.locator(`td[data-day="${date}"]:not([data-outside])`);
    await expect(cell("2021-11-05")).toHaveText("d05");
    await expect(page.locator("thead th")).toHaveText(["", "S", "M", "T", "W", "T", "F", "S"]);
    await expect(page.getByRole("rowheader").first()).toHaveText("W45");
    await expect(monthDropdown(page).locator("option")).toHaveText(Array.from({ length: 12 }, (_, index) => `M${index + 1}`));
    await expect(yearDropdown(page).locator("option")).toHaveText(["'20", "'21", "'22"]);
    await nextButton(page).click();
    await expect(cell("2021-12-05")).toHaveText("d05");
    await expect(page.getByRole("rowheader").first()).toHaveText("W49");
    await expect(monthDropdown(page)).toHaveValue("2021-12-01");
  });
});
