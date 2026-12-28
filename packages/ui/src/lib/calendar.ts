import {
  addDays,
  addMonths,
  type CalendarDate,
  type DateFormat,
  type DateRange,
  type DateSystem,
  dayOf,
  daysBetween,
  endOfMonth,
  formatDate,
  formatNumber,
  startOfMonth,
  startOfYear,
  weekdayOf,
  yearOf,
} from "./dates";

export type DateRule =
  | boolean
  | CalendarDate
  | DateRange
  | { before: CalendarDate }
  | { after: CalendarDate }
  | { before: CalendarDate; after: CalendarDate }
  | { dayOfWeek: number | number[] };
export type Matcher = DateRule | ((date: CalendarDate) => boolean);
export type Mode = "single" | "multiple" | "range";
export type Selected = CalendarDate | CalendarDate[] | DateRange | null;
export type Modifiers = Record<string, boolean>;
export type MoveBy = "day" | "week" | "startOfWeek" | "endOfWeek" | "month" | "year";

export interface Weeks {
  weekStartsOn?: number;
  firstWeekContainsDate?: number;
  ISOWeek?: boolean;
  broadcastCalendar?: boolean;
}

export type System = DateSystem & Weeks;

const sundayRegions = /^(AG|AS|BD|BR|BS|BT|BW|BZ|CA|CO|DM|DO|ET|GT|GU|HK|HN|ID|IL|IN|JM|JP|KE|KH|KR|LA|MH|MM|MO|MT|MX|MZ|NI|NP|PA|PE|PH|PK|PR|PT|PY|SA|SG|SV|TH|TT|TW|UM|US|VE|VI|WS|YE|ZA|ZW)$/;
const saturdayRegions = /^(AE|AF|BH|DJ|DZ|EG|IQ|IR|JO|KW|LY|OM|QA|SD|SY)$/;

export function weekStart(locale = "en-US"): number {
  const region = new Intl.Locale(locale).maximize().region ?? "";
  return sundayRegions.test(region) ? 0 : saturdayRegions.test(region) ? 6 : 1;
}

const startsOn = ({ locale, weekStartsOn, ISOWeek, broadcastCalendar }: System) => (ISOWeek || broadcastCalendar ? 1 : (weekStartsOn ?? weekStart(locale)));

export const startOfWeek = (date: CalendarDate, system: System): CalendarDate => addDays(date, -((weekdayOf(date) - startsOn(system) + 7) % 7));

export function weekNumber(date: CalendarDate, system: System): number {
  const { calendar, locale, firstWeekContainsDate = weekStart(locale) === 1 ? 4 : 1, ISOWeek } = system;
  const deciding = addDays(startOfWeek(date, system), 7 - (ISOWeek ? 4 : firstWeekContainsDate));
  return Math.floor(daysBetween(startOfYear(deciding, calendar), deciding) / 7) + 1;
}

export const sameMonth = (left: CalendarDate, right: CalendarDate, calendar?: string): boolean => startOfMonth(left, calendar) === startOfMonth(right, calendar);

export function monthDates(month: CalendarDate, system: System & { fixedWeeks?: boolean }): CalendarDate[] {
  const { calendar, broadcastCalendar, fixedWeeks } = system;
  const first = startOfWeek(startOfMonth(month, calendar), system);
  const weeks = broadcastCalendar
    ? fixedWeeks || sameMonth(addDays(first, 34), month, calendar) ? 5 : 4
    : fixedWeeks ? 6 : Math.ceil((daysBetween(first, endOfMonth(month, calendar)) + 1) / 7);
  return Array.from({ length: weeks * 7 }, (_, index) => addDays(first, index));
}

export const inRange = ({ from, to }: DateRange, date: CalendarDate, excludeEnds = false): boolean => {
  if (!from || !to) return !excludeEnds && date === (to || from);
  const [first, last] = from > to ? [to, from] : [from, to];
  return excludeEnds ? date > first && date < last : date >= first && date <= last;
};

export const isRelative = (date: CalendarDate): boolean => /today|X/.test(date);
export const resolve = (date: CalendarDate, now: CalendarDate): CalendarDate =>
  isRelative(date) ? now && (date === "today" ? now : date.replace(/X/g, (_, index: number) => now.charAt(index))) : date;

export function resolveAll(selected: Selected | undefined, now: CalendarDate): Selected {
  if (!selected) return null;
  if (typeof selected === "string") return resolve(selected, now) || null;
  if (Array.isArray(selected)) return selected.map((date) => resolve(date, now));
  const { from, to } = selected;
  return { from: from && resolve(from, now), to: to && resolve(to, now) };
}

export function matches(date: CalendarDate, matcher: Matcher | readonly Matcher[] | undefined, now = ""): boolean {
  if (Array.isArray(matcher)) return matcher.some((each: Matcher) => matches(date, each, now));
  const rule = matcher as Matcher | undefined;
  if (typeof rule === "function") return rule(date);
  if (typeof rule === "string") return resolve(rule, now) === date;
  if (!rule || typeof rule !== "object") return rule === true;
  if ("dayOfWeek" in rule) return [rule.dayOfWeek].flat().includes(weekdayOf(date));
  if ("before" in rule || "after" in rule) {
    const { before = "", after = "" } = rule as { before?: string; after?: string };
    const early = before !== "" && date < resolve(before, now);
    const late = after !== "" && date > resolve(after, now);
    return before && after && resolve(before, now) > resolve(after, now) ? early && late : early || late;
  }
  const { from, to } = rule as DateRange;
  return inRange({ from: from && resolve(from, now), to: to && resolve(to, now) }, date);
}

export function rangeMatches({ from, to }: { from: CalendarDate; to: CalendarDate }, matcher: Matcher | readonly Matcher[], now = ""): boolean {
  const rules = [matcher].flat().filter((rule) => typeof rule !== "object" || !("from" in rule) || rule.to) as Matcher[];
  for (let date = from; date <= to; date = addDays(date, 1)) if (matches(date, rules, now)) return true;
  return false;
}

export function addToRange(date: CalendarDate, { from, to }: DateRange = {}, min = 0, max = 0, required = false): DateRange | null {
  const start = { from: date, to: min > 0 ? undefined : date };
  let range: DateRange | null;
  if (!from) range = start;
  else if (!to) range = date === from ? (required ? { from } : null) : date < from ? { from: date, to: from } : { from, to: date };
  else if (from === date && to === date) range = required ? { from, to } : null;
  else if (from === date || to === date) range = start;
  else range = date < from ? { from: date, to } : { from, to: date };
  const days = range?.from && range.to ? daysBetween(range.from, range.to) : 0;
  return range?.to && ((max > 0 && days > max) || (min > 1 && days < min)) ? { from: date } : range;
}

export interface Choosing {
  mode?: Mode;
  required?: boolean;
  min?: number;
  max?: number;
  excludeDisabled?: boolean;
  disabled?: Matcher | readonly Matcher[];
}

export function isSelected(selected: Selected | undefined, date: CalendarDate): boolean {
  if (!selected || typeof selected === "string") return selected === date;
  return Array.isArray(selected) ? selected.includes(date) : inRange(selected, date);
}

export function choose(date: CalendarDate, selected: Selected, { mode, required, min, max, excludeDisabled, disabled }: Choosing, now = ""): Selected {
  if (mode === "single") return !required && isSelected(selected, date) ? null : date;
  if (mode === "multiple") {
    const dates = (selected ?? []) as CalendarDate[];
    if (!isSelected(dates, date)) return dates.length === max ? [date] : [...dates, date];
    return dates.length === min || (required && dates.length === 1) ? dates : dates.filter((each) => each !== date);
  }
  const range = addToRange(date, (selected ?? {}) as DateRange, min, max, required);
  return excludeDisabled && disabled && range?.from && range.to && rangeMatches({ from: range.from, to: range.to }, disabled, now) ? { from: date } : range;
}

export interface Bounds {
  startMonth?: CalendarDate;
  endMonth?: CalendarDate;
}

export interface Paging extends Bounds {
  numberOfMonths?: number;
  pagedNavigation?: boolean;
  disableNavigation?: boolean;
  calendar?: string;
}

export function firstMonth(wanted: CalendarDate, { startMonth, endMonth, numberOfMonths = 1, calendar }: Paging): CalendarDate {
  let month = startOfMonth(wanted, calendar);
  if (endMonth && month > endMonth) month = startOfMonth(addMonths(endMonth, 1 - numberOfMonths, calendar), calendar);
  return startMonth && month < startOfMonth(startMonth, calendar) ? startOfMonth(startMonth, calendar) : month;
}

export const clampMonth = (wanted: CalendarDate, bounds: Paging): CalendarDate => firstMonth(wanted, { ...bounds, numberOfMonths: 1 });

export function turnMonth(first: CalendarDate, direction: 1 | -1, paging: Paging): CalendarDate {
  const { startMonth, endMonth, numberOfMonths = 1, pagedNavigation, disableNavigation, calendar } = paging;
  const month = startOfMonth(first, calendar);
  const blocked = direction > 0 ? endMonth && addMonths(month, numberOfMonths, calendar) > endMonth : startMonth && month <= startMonth;
  return disableNavigation || blocked ? "" : addMonths(month, direction * (pagedNavigation ? numberOfMonths : 1), calendar);
}

export function shift(date: CalendarDate, by: MoveBy, direction: 1 | -1, system: System): CalendarDate {
  const { calendar } = system;
  if (by === "startOfWeek" || by === "endOfWeek") {
    const span = system.broadcastCalendar ? monthDates(date, system) : [startOfWeek(date, system), addDays(startOfWeek(date, system), 6)];
    return (by === "startOfWeek" ? span[0] : span.at(-1)) as CalendarDate;
  }
  return by === "day" || by === "week" ? addDays(date, direction * (by === "day" ? 1 : 7)) : addMonths(date, direction * (by === "month" ? 1 : 12), calendar);
}

export function nextFocus(
  date: CalendarDate,
  by: MoveBy,
  direction: 1 | -1,
  options: System & Bounds & { disabled?: Matcher | readonly Matcher[]; hidden?: Matcher | readonly Matcher[]; now?: string },
): CalendarDate {
  const { startMonth, endMonth, disabled, hidden, now } = options;
  let next = date;
  for (let attempt = 0; attempt < 366; attempt += 1) {
    next = shift(next, by, direction, options);
    if (direction < 0 && startMonth && next < startMonth) next = startMonth;
    if (direction > 0 && endMonth && next > endMonth) next = endMonth;
    if (!matches(next, disabled, now) && !matches(next, hidden, now)) return next;
  }
  return "";
}

export interface Labels {
  labelNav?: string;
  labelPrevious?: string;
  labelNext?: string;
  labelMonthDropdown?: string;
  labelYearDropdown?: string;
  labelWeekNumber?: string;
  labelWeekNumberHeader?: string;
  labelToday?: string;
  labelSelected?: string;
}

export const defaultLabels: Required<Labels> = {
  labelNav: "",
  labelPrevious: "Go to the Previous Month",
  labelNext: "Go to the Next Month",
  labelMonthDropdown: "Choose the Month",
  labelYearDropdown: "Choose the Year",
  labelWeekNumber: "Week {}",
  labelWeekNumberHeader: "Week Number",
  labelToday: "Today, {}",
  labelSelected: "{}, selected",
};

export interface Formatters {
  formatCaption?: DateFormat;
  formatDay?: DateFormat;
  formatMonthDropdown?: DateFormat;
  formatWeekdayName?: DateFormat;
  formatYearDropdown?: DateFormat;
  formatWeekNumber?: string;
  formatWeekNumberHeader?: string;
  formatMonthCaption?: DateFormat;
  formatYearCaption?: DateFormat;
}

export const formattersOf = ({ formatMonthCaption, formatYearCaption, ...own }: Formatters): Formatters => ({
  formatCaption: formatMonthCaption,
  formatYearDropdown: formatYearCaption,
  ...own,
});

export const caption = (month: CalendarDate, system: System, options?: DateFormat | null): string =>
  options ? formatDate(month, options, system) : `${formatDate(month, { month: "long" }, system)} ${formatNumber(yearOf(month, system.calendar), system.numerals)}`;

export function weekdayName(date: CalendarDate, system: System, options?: DateFormat | null): string {
  if (options) return formatDate(date, options, system);
  const short = formatDate(date, { weekday: "short" }, system);
  if (/^[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}]/u.test(short)) return short.slice(0, 2);
  return short.startsWith("ال") ? short.slice(2) : formatDate(date, { weekday: "narrow" }, system);
}

export const fill = (text: string, value: string | number): string => text.replace("{}", `${value}`);

export function dayLabel(date: CalendarDate, modifiers: Modifiers, system: System, { labelToday, labelSelected }: Required<Labels> = defaultLabels): string {
  let label = formatDate(date, "full", system);
  if (modifiers.today) label = fill(labelToday, label);
  return modifiers.selected ? fill(labelSelected, label) : label;
}

export interface Option {
  value: string;
  label: string;
  disabled: boolean;
}

export function monthOptions(month: CalendarDate, { startMonth, endMonth }: Bounds, system: System, options: DateFormat = { month: "long" }): Option[] {
  const list: Option[] = [];
  const year = yearOf(month, system.calendar);
  for (let value = startOfYear(month, system.calendar); yearOf(value, system.calendar) === year; value = addMonths(value, 1, system.calendar)) {
    const disabled = Boolean((startMonth && value < startOfMonth(startMonth, system.calendar)) || (endMonth && value > endMonth));
    list.push({ value, label: formatDate(value, options, system), disabled });
  }
  return list;
}

export function yearOptions({ startMonth, endMonth }: Bounds, system: System, options?: DateFormat | null): Option[] {
  if (!startMonth || !endMonth) return [];
  const first = yearOf(startMonth, system.calendar);
  return Array.from({ length: yearOf(endMonth, system.calendar) - first + 1 }, (_, index) => ({
    value: `${first + index}`,
    label: options ? formatDate(addMonths(startMonth, index * 12, system.calendar), options, system) : formatNumber(first + index, system.numerals),
    disabled: false,
  }));
}

export interface GridOptions extends System, Bounds {
  fixedWeeks?: boolean;
  showOutsideDays?: boolean;
  disabled?: Matcher | readonly Matcher[];
  hidden?: Matcher | readonly Matcher[];
  modifiers?: Record<string, Matcher | readonly Matcher[] | undefined>;
}

export function dayModifiers(date: CalendarDate, month: CalendarDate, options: GridOptions, now = "", focused = ""): Modifiers {
  const { calendar, startMonth, endMonth, showOutsideDays, broadcastCalendar, disabled, hidden, modifiers = {} } = options;
  const outside = !sameMonth(date, month, calendar);
  const unseen =
    matches(date, hidden, now) ||
    Boolean(startMonth && date < startOfMonth(startMonth, calendar)) ||
    Boolean(endMonth && date > endOfMonth(endMonth, calendar)) ||
    (outside && (broadcastCalendar ? showOutsideDays === false : !showOutsideDays));
  const all: Modifiers = {
    focused: !unseen && focused === date + month,
    disabled: matches(date, disabled, now),
    hidden: unseen,
    outside,
    today: date === now,
  };
  for (const name in modifiers) all[name] = matches(date, modifiers[name], now);
  return all;
}

export function selectionModifiers(date: CalendarDate, all: Modifiers, selected: Selected | undefined): Modifiers {
  const chosen = isSelected(selected, date) || all.selected === true;
  if (!selected || typeof selected === "string" || Array.isArray(selected)) return { ...all, selected: chosen };
  const { from, to } = selected;
  const whole = Boolean(from && to);
  return { ...all, selected: chosen, range_start: whole && date === from, range_end: whole && date === to, range_middle: inRange(selected, date, true) };
}

export function focusTarget(cells: readonly { modifiers: Modifiers; focusable: boolean; date: CalendarDate; month: CalendarDate }[], last = ""): number {
  let best = -1;
  let rank = 0;
  cells.forEach(({ modifiers, focusable, date, month }, index) => {
    const own = !focusable ? 0 : modifiers.focused ? 5 : last === date + month ? 4 : modifiers.selected ? 3 : modifiers.today ? 2 : 1;
    if (own > rank) [best, rank] = [index, own];
  });
  return best;
}

export interface Day {
  date: CalendarDate;
  month: CalendarDate;
  stamp: string;
  text: string;
  note: string;
  label: string;
  look: string;
  css: string;
  tab: boolean;
  focused: boolean;
  disabled: boolean;
  hidden: boolean;
  outside: boolean;
  today: boolean;
  selected: boolean;
  single: string;
  start?: string;
  end?: string;
  middle?: string;
}

export interface Head {
  month: CalendarDate;
  label: string;
  monthText: string;
  yearText: string;
  rows: number;
  numbers: string[];
  numberLabels: string[];
}

export interface Weekday {
  label: string;
  text: string;
}

export const rows = [0, 1, 2, 3, 4, 5];
export const columns = [0, 1, 2, 3, 4, 5, 6];
export const away = (month: CalendarDate, { endMonth }: Bounds) => Boolean(endMonth && month > endMonth);

export const monthsFrom = (first: CalendarDate, count: number, reverse: boolean, calendar?: string) => {
  const months = Array.from({ length: count }, (_, index) => addMonths(first, index, calendar));
  return reverse ? months.reverse() : months;
};

export const headsOf = (months: CalendarDate[], bounds: Bounds, system: System, fixedWeeks: boolean, labels: Required<Labels>, captionFormat: DateFormat | null, monthFormat: DateFormat, numberText = "{}"): Head[] =>
  months.map((month) => {
    const dates = monthDates(month, { ...system, fixedWeeks });
    const numbers = rows.slice(0, dates.length / 7).map((row) => weekNumber(dates[row * 7] as string, system));
    return {
      month,
      label: caption(month, system, captionFormat),
      monthText: formatDate(month, monthFormat, system),
      yearText: formatDate(month, { year: "numeric" }, system),
      rows: away(month, bounds) ? 0 : numbers.length,
      numbers: numbers.map((number) => fill(numberText, formatNumber(number, system.numerals, 2))),
      numberLabels: numbers.map((number) => fill(labels.labelWeekNumber, number)),
    };
  });

export interface Mark {
  name: string;
  rule: Exclude<DateRule, { dayOfWeek: number | number[] }> | { dayOfWeek: number };
}

export const marksOf = (modifiers: Record<string, DateRule | DateRule[]>): Mark[] =>
  Object.entries(modifiers).flatMap(([name, rules]) =>
    [rules].flat().flatMap((rule): Mark[] => (typeof rule === "object" && "dayOfWeek" in rule ? [rule.dayOfWeek].flat().map((dayOfWeek) => ({ name, rule: { dayOfWeek } })) : [{ name, rule }])),
  );

export const gather = (marks: Mark[]) => {
  const all: Record<string, DateRule[]> = {};
  for (const { name, rule } of marks) (all[name] ??= []).push(rule);
  return all;
};

export interface Grid extends Bounds {
  system: System;
  fixedWeeks: boolean;
  showOutsideDays?: boolean;
  disabled?: DateRule | DateRule[];
  hidden?: DateRule | DateRule[];
  marks: Mark[];
}

export const modifiersOf = (date: CalendarDate, month: CalendarDate, grid: Grid, selected: Selected, now: string, focused = "") =>
  selectionModifiers(date, dayModifiers(date, month, { ...grid, ...grid.system, modifiers: gather(grid.marks) }, now, focused), selected);

export const joined = (names: string[], values: Record<string, string>, by: string) => names.map((name) => values[name]).filter(Boolean).join(by);

export const daysOf = (
  months: CalendarDate[],
  grid: Grid,
  selected: Selected,
  now: string,
  focused: string,
  last: string,
  looks: Record<string, string>,
  styles: Record<string, string>,
  labels: Required<Labels>,
  formatDay: DateFormat | null,
  notes: Mark[] = [],
): Day[] => {
  const { system } = grid;
  const found = months.flatMap((month) => {
    const dates = monthDates(month, { ...system, fixedWeeks: grid.fixedWeeks });
    return rows.flatMap((row) => columns.map((column) => dates[row * 7 + column] ?? addDays(dates[0] as string, row * 7 + column))).map((date, index) => {
      const modifiers = modifiersOf(date, month, grid, selected, now, focused);
      return { date, month, modifiers, focusable: index < dates.length && !modifiers.disabled && !modifiers.hidden && !modifiers.outside };
    });
  });
  const target = focusTarget(found, last);
  return found.map(({ date, month, modifiers }, index) => {
    const names = Object.keys(modifiers).filter((name) => modifiers[name]);
    const ranged = "range_start" in modifiers;
    const { range_start: start = false, range_end: end = false, range_middle: middle = false } = modifiers;
    return {
      date,
      month,
      stamp: formatDate(date, {}, system),
      text: formatDay ? formatDate(date, formatDay, system) : formatNumber(dayOf(date, system.calendar), system.numerals),
      note: (!modifiers.outside && notes.find(({ rule }) => matches(date, rule, now))?.name) || "",
      label: dayLabel(date, modifiers, system, labels),
      look: joined(["day", ...names], looks, " "),
      css: joined(["day", ...names], styles, "; "),
      tab: index === target,
      focused: modifiers.focused === true,
      disabled: modifiers.disabled === true,
      hidden: modifiers.hidden === true,
      outside: modifiers.outside === true,
      today: modifiers.today === true,
      selected: modifiers.selected === true,
      single: `${modifiers.selected && !start && !end && !middle}`,
      start: ranged ? `${start}` : undefined,
      end: ranged ? `${end}` : undefined,
      middle: ranged ? `${middle}` : undefined,
    };
  });
};

export const weekdaysOf = (system: System, formatters: Formatters): Weekday[] =>
  columns.map((column) => {
    const date = addDays(startOfWeek("2024-01-07", system), column);
    return { label: formatDate(date, { weekday: "long" }, system), text: weekdayName(date, system, formatters.formatWeekdayName) };
  });

export const boundsFrom = ({ fromMonth, toMonth, fromYear, toYear }: { fromMonth?: CalendarDate; toMonth?: CalendarDate; fromYear?: number; toYear?: number }) => ({
  start: fromMonth || (fromYear ? `${fromYear}-01-01` : ""),
  end: toMonth || (toYear ? `${toYear}-12-31` : ""),
});

export const boundsOf = (startMonth: string, endMonth: string, years: boolean, now: string, calendar?: string): Bounds => ({
  startMonth: startMonth ? startOfMonth(startMonth, calendar) : years ? startOfYear(addMonths(now, -1200, calendar), calendar) : undefined,
  endMonth: endMonth ? endOfMonth(endMonth, calendar) : years ? addDays(addMonths(startOfYear(now, calendar), 12, calendar), -1) : undefined,
});
