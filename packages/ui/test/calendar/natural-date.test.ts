import { describe, test } from "node:test";
import { expect } from "@playwright/test";
import { parseDate } from "../../src/lib/natural-date";

const now = "2025-06-11";
const cases: Record<string, [string, string][]> = {
  "a day near today": [
    ["today", "2025-06-11"], ["Tonight", "2025-06-11"], ["Tomorrow", "2025-06-12"], ["yesterday", "2025-06-10"],
    ["the day after tomorrow", "2025-06-13"], ["day before yesterday", "2025-06-09"], ["last night", "2025-06-10"],
  ],
  "a distance": [
    ["In 2 days", "2025-06-13"], ["in a week", "2025-06-18"], ["in two weeks", "2025-06-25"], ["in a few days", "2025-06-14"],
    ["in a couple of months", "2025-08-11"], ["3 days ago", "2025-06-08"], ["a year ago", "2024-06-11"], ["2 weeks from now", "2025-06-25"],
    ["10 days later", "2025-06-21"], ["in 1 quarter", "2025-09-11"],
  ],
  "a period": [
    ["next week", "2025-06-18"], ["next month", "2025-07-11"], ["last year", "2024-06-11"], ["next 3 days", "2025-06-14"],
    ["this week", "2025-06-08"], ["this month", "2025-06-01"], ["this year", "2025-01-01"],
  ],
  "a weekday": [
    ["friday", "2025-06-13"], ["monday", "2025-06-09"], ["on Thursday", "2025-06-12"], ["this monday", "2025-06-16"],
    ["last wednesday", "2025-06-04"], ["next monday", "2025-06-16"], ["next friday", "2025-06-20"], ["next sunday", "2025-06-22"], ["next tues", "2025-06-17"],
  ],
  "a written date": [
    ["June 01, 2025", "2025-06-01"], ["june 20th", "2025-06-20"], ["1 January 2026", "2026-01-01"], ["20th of August", "2025-08-20"],
    ["Jan 3", "2025-01-03"], ["December 30", "2024-12-30"], ["Sept. 9, 2024", "2024-09-09"], ["May", "2025-05-01"], ["June 2026", "2026-06-01"],
    ["2025-07-04", "2025-07-04"], ["7/4/2025", "2025-07-04"], ["25/12/2025", "2025-12-25"], ["7/4", "2025-07-04"], ["3/5/99", "1999-03-05"],
  ],
  "a sentence": [["Remind me in 2 days please", "2025-06-13"], ["Meet on Friday, not next week", "2025-06-13"]],
  "nothing to read": [["", ""], ["hello", ""], ["marching", ""], ["February 30, 2025", ""], ["13/13/2025", ""], ["in days", ""], ["monkey", ""]],
};

for (const [name, list] of Object.entries(cases))
  describe(name, () => {
    for (const [text, date] of list) test(`${JSON.stringify(text)} is ${date || "no date"}`, () => expect(parseDate(text, now)).toBe(date));
  });

test("a day that is nearer in another year takes that year", () => {
  expect(parseDate("January 5", "2025-12-20")).toBe("2026-01-05");
  expect(parseDate("December 30", "2026-01-10")).toBe("2025-12-30");
});

test("a month without the day ends on its last day", () => {
  expect(parseDate("next month", "2025-01-31")).toBe("2025-02-28");
});
