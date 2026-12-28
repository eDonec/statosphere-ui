import { addDays, addMonths, type CalendarDate, daysBetween, startOfMonth, startOfYear, weekdayOf } from "./dates";

const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const weekdays = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const amounts: Record<string, number> = {
  a: 1, an: 1, one: 1, two: 2, "a couple of": 2, "a couple": 2, three: 3, few: 3, "a few": 3, four: 4, five: 5, six: 6,
  seven: 7, several: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
};

const amount = `(\\d+|${Object.keys(amounts).sort((left, right) => right.length - left.length).join("|")})`;
const unit = "(day|week|month|quarter|year)s?";
const weekday = "(sun|mon|tue|wed|thu|fri|sat)(?:day|sday|s|nesday|rsday|rs|r|urday)?";
const month = "(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)(?:uary|ruary|ch|il|e|y|ust|t|tember|ober|ember)?\\.?";
const nth = "(\\d{1,2})(?:st|nd|rd|th)?";
const year = "(\\d{4}|'\\d{2})";

const size = (text: string) => amounts[text] ?? Number(text);
const pad = (value: number) => `${value}`.padStart(2, "0");
const fullYear = (text: string) => {
  const value = Number(text.replace("'", ""));
  return value > 99 ? value : value + (value > 50 ? 1900 : 2000);
};

function plain(year: number, month: number, day: number): CalendarDate {
  const first = `${`${year}`.padStart(4, "0")}-${pad(month)}-01`;
  if (month < 1 || month > 12 || day < 1 || day > daysBetween(first, addMonths(first, 1))) return "";
  return `${first.slice(0, 8)}${pad(day)}`;
}

function nearest(now: CalendarDate, month: number, day: number, given?: string): CalendarDate {
  if (given) return plain(fullYear(given), month, day);
  const middle = Number(now.slice(0, 4));
  const near = [middle, middle - 1, middle + 1].map((each) => plain(each, month, day)).filter(Boolean);
  return near.sort((left, right) => Math.abs(daysBetween(now, left)) - Math.abs(daysBetween(now, right)))[0] ?? "";
}

function step(now: CalendarDate, count: number, by: string): CalendarDate {
  if (by === "day" || by === "week") return addDays(now, by === "day" ? count : count * 7);
  return addMonths(now, count * (by === "month" ? 1 : by === "quarter" ? 3 : 12));
}

function toWeekday(now: CalendarDate, name: string, which = ""): CalendarDate {
  const from = weekdayOf(now);
  const to = weekdays.indexOf(name);
  const forward = (to - from + 7) % 7;
  const back = forward - 7;
  if (which === "last" || which === "past") return addDays(now, back);
  if (which === "this") return addDays(now, forward);
  if (which !== "next") return addDays(now, forward < -back ? forward : back);
  if (from === 0 || from === 6) return addDays(now, forward === 0 ? 7 : from === 6 && to === 0 ? 8 : forward);
  return addDays(now, to !== 0 && to < from ? forward : forward + 7);
}

const readers: [string, (now: CalendarDate, ...found: string[]) => CalendarDate][] = [
  ["(\\d{4})[-/](\\d{1,2})[-/](\\d{1,2})", (_, y, m, d) => plain(Number(y), Number(m), Number(d))],
  [
    "(\\d{1,2})[/.-](\\d{1,2})(?:[/.-](\\d{4}|\\d{2}))?",
    (now, first, second, y) => (Number(first) > 12 ? nearest(now, Number(second), Number(first), y) : nearest(now, Number(first), Number(second), y)),
  ],
  [`${month} ${nth}(?:,? ${year})?(?!\\d)`, (now, m, d, y) => nearest(now, months.indexOf(m as string) + 1, Number(d), y)],
  [`${nth}(?: of)?[ -]${month}(?:,?[ -]${year})?`, (now, d, m, y) => nearest(now, months.indexOf(m as string) + 1, Number(d), y)],
  [`${month}(?:,? ${year}|(?! \\d))`, (now, m, y) => nearest(now, months.indexOf(m as string) + 1, 1, y)],
  ["(?:the )?day after tomorrow", (now) => addDays(now, 2)],
  ["(?:the )?day before yesterday", (now) => addDays(now, -2)],
  [`(?:in|within) ${amount} ${unit}`, (now, count, by) => step(now, size(count as string), by as string)],
  [`${amount} ${unit} (ago|before now|earlier)`, (now, count, by) => step(now, -size(count as string), by as string)],
  [
    `${amount} ${unit} (?:from (?:now|today)|later|after (?:now|today))`,
    (now, count, by) => step(now, size(count as string), by as string),
  ],
  [`(next|last|past) (?:${amount} )?${unit}`, (now, which, count, by) => step(now, size(count ?? "one") * (which === "next" ? 1 : -1), by as string)],
  ["this (week|month|quarter|year)", (now, by) => (by === "week" ? addDays(now, -weekdayOf(now)) : by === "year" ? startOfYear(now) : startOfMonth(now))],
  [`(?:on )?(?:(this|next|last|past) )?${weekday}`, (now, which, name) => toWeekday(now, name as string, which)],
  ["(today|tonight|now)", (now) => now],
  ["(?:tomorrow|tmr|tmrw)", (now) => addDays(now, 1)],
  ["(?:yesterday|last night)", (now) => addDays(now, -1)],
];

export function parseDate(text: string, now: CalendarDate): CalendarDate {
  const words = text.toLowerCase().replace(/\s+/g, " ");
  let best = "";
  let start = Number.POSITIVE_INFINITY;
  for (const [pattern, read] of readers) {
    const found = new RegExp(`(?<![\\w/.-])${pattern}(?![\\w/])`).exec(words);
    if (!found || found.index >= start) continue;
    const date = read(now, ...found.slice(1));
    if (date) [best, start] = [date, found.index];
  }
  return best;
}
