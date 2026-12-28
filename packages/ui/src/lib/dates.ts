export type CalendarDate = string;

export interface DateRange {
  from?: CalendarDate;
  to?: CalendarDate;
}

export interface DateSystem {
  locale?: string;
  calendar?: string;
  numerals?: string;
}

export type DateFormat = Pick<Intl.DateTimeFormatOptions, "era" | "year" | "month" | "day" | "weekday">;
export type DateStyle = "full" | "long" | "medium" | "short";

const length = 864e5;
const kept = new Map<string, Intl.DateTimeFormat>();

const formatter = ({ locale = "en-US", calendar = "gregory", numerals = "latn" }: DateSystem, options: Intl.DateTimeFormatOptions) => {
  const all = { timeZone: "UTC", calendar, numberingSystem: numerals, ...options };
  const key = locale + JSON.stringify(all);
  const found = kept.get(key) ?? new Intl.DateTimeFormat(locale, all);
  kept.set(key, found);
  return found;
};

const read = (date: CalendarDate, field: "day" | "year", calendar: string) =>
  parseInt(formatter({ calendar }, { [field]: "numeric" }).format(Date.parse(date)));

export const today = (timeZone = ""): CalendarDate => new Date().toLocaleDateString("sv", timeZone ? { timeZone } : {});
export const fromDate = (date: Date): CalendarDate => date.toLocaleDateString("sv");
export const isDate = (text: string): boolean => /^\d{4}-\d\d-\d\d$/.test(text) && new Date(text).toJSON()?.startsWith(text) === true;

export const weekdayOf = (date: CalendarDate): number => new Date(date).getUTCDay();
export const dayOf = (date: CalendarDate, calendar = "gregory"): number => (calendar === "gregory" ? +date.slice(8) : read(date, "day", calendar));
export const yearOf = (date: CalendarDate, calendar = "gregory"): number => (calendar === "gregory" ? +date.slice(0, 4) : read(date, "year", calendar));

export const daysBetween = (from: CalendarDate, to: CalendarDate): number => (Date.parse(to) - Date.parse(from)) / length;
export const addDays = (date: CalendarDate, count: number): CalendarDate => new Date(Date.parse(date) + count * length).toISOString().slice(0, 10);

export const startOfMonth = (date: CalendarDate, calendar?: string): CalendarDate => addDays(date, 1 - dayOf(date, calendar));
export const endOfMonth = (date: CalendarDate, calendar?: string): CalendarDate =>
  addDays(startOfMonth(addDays(startOfMonth(date, calendar), 32), calendar), -1);

export function addMonths(date: CalendarDate, count: number, calendar?: string): CalendarDate {
  let month = startOfMonth(date, calendar);
  for (let left = Math.abs(count); left > 0; left -= 1) month = startOfMonth(addDays(month, count > 0 ? 32 : -1), calendar);
  return addDays(month, Math.min(dayOf(date, calendar), dayOf(endOfMonth(month, calendar), calendar)) - 1);
}

export function startOfYear(date: CalendarDate, calendar?: string): CalendarDate {
  const year = yearOf(date, calendar);
  let month = startOfMonth(date, calendar);
  for (let before = addMonths(month, -1, calendar); yearOf(before, calendar) === year; before = addMonths(month, -1, calendar)) month = before;
  return month;
}

const ordinal = (day: number) => (day > 10 && day < 14 ? "" : ["", "st", "nd", "rd"][day % 10]) || "th";

export function formatDate(
  date: CalendarDate | null | undefined,
  style: DateFormat | DateStyle = "long",
  system: DateSystem | string = {},
): string {
  if (!date) return "";
  const { locale = "en-US", ...rest } = typeof system === "string" ? { locale: system } : system;
  const format = formatter({ locale, ...rest }, typeof style === "string" ? { dateStyle: style } : style);
  return (style === "long" || style === "full") && /^en(-US)?$/.test(locale)
    ? format.formatToParts(Date.parse(date)).map(({ type, value }) => (type === "day" ? value + ordinal(+value) : value)).join("")
    : format.format(Date.parse(date));
}

export const formatNumber = (value: number, numerals = "latn", digits = 1): string =>
  value.toLocaleString(`en-u-nu-${numerals}`, { useGrouping: false, minimumIntegerDigits: digits });
