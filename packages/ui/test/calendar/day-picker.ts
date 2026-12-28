import {
  addToRange as extend,
  boundsFrom,
  boundsOf,
  type Bounds,
  caption,
  dayLabel,
  defaultLabels,
  dayModifiers,
  fill,
  firstMonth,
  type Formatters,
  formattersOf,
  focusTarget,
  inRange,
  joined,
  type Matcher,
  matches,
  monthDates,
  monthOptions,
  type Modifiers,
  monthsFrom,
  type MoveBy,
  nextFocus,
  type Paging,
  rangeMatches,
  sameMonth,
  selectionModifiers,
  startOfWeek as weekOf,
  type System,
  turnMonth,
  weekdayName,
  yearOptions,
} from "../../src/lib/calendar";
import { addDays, addMonths, type CalendarDate, type DateRange, dayOf, endOfMonth, formatDate, formatNumber, startOfMonth, startOfYear, today, weekdayOf, yearOf } from "../../src/lib/dates";

export { getDefaultClassNames } from "../../src/ui/calendar";
export { today, weekdayOf, yearOf, type CalendarDate, type DateRange, type Modifiers };
export { addDays, addMonths, endOfMonth, startOfMonth, startOfYear };

type Rules = Matcher | readonly Matcher[];
interface Options extends Omit<Paging, "calendar"> {
  month?: CalendarDate;
  defaultMonth?: CalendarDate;
  today?: CalendarDate;
  fixedWeeks?: boolean;
  ISOWeek?: boolean;
  reverseMonths?: boolean;
  captionLayout?: string;
  fromYear?: number;
  toYear?: number;
}

export type DayPickerProps = Options;
export type MoveFocusBy = MoveBy;
export type MoveFocusDir = "after" | "before";

export const day = (year: number, month = 0, date = 1): CalendarDate => new Date(Date.UTC(year, month, date)).toISOString().slice(0, 10);
export const DayFlag = { disabled: "disabled", hidden: "hidden", outside: "outside", focused: "focused", today: "today" } as const;

export class DateLib {
  readonly system: System;
  constructor(system: System = {}) {
    this.system = system;
  }
}

export class CalendarDay {
  readonly date: CalendarDate;
  readonly displayMonth: CalendarDate;
  constructor(date: CalendarDate, displayMonth: CalendarDate) {
    this.date = date;
    this.displayMonth = displayMonth;
  }
}

export class CalendarWeek {
  readonly weekNumber: number;
  readonly days: CalendarDay[];
  constructor(number: number, days: CalendarDay[]) {
    this.weekNumber = number;
    this.days = days;
  }
}

export class CalendarMonth {
  readonly date: CalendarDate;
  readonly weeks: CalendarWeek[];
  constructor(date: CalendarDate, weeks: CalendarWeek[]) {
    this.date = date;
    this.weeks = weeks;
  }
}

export const defaultDateLib = new DateLib();
const way = (direction: MoveFocusDir) => (direction === "after" ? 1 : -1);
const set = <T>(value: T | null | "") => value || undefined;

export const subDays = (date: CalendarDate, count: number) => addDays(date, -count);
export const addWeeks = (date: CalendarDate, count: number) => addDays(date, count * 7);
export const addYears = (date: CalendarDate, count: number) => addMonths(date, count * 12);
export const startOfDay = (date: CalendarDate) => date;
export const endOfYear = (date: CalendarDate) => addDays(startOfYear(addYears(date, 1)), -1);
export const isSameDay = (left: CalendarDate, right: CalendarDate) => left === right;
export const isSameMonth = (left: CalendarDate, right: CalendarDate) => sameMonth(left, right);
export const startOfWeek = (date: CalendarDate) => addDays(date, -weekdayOf(date));
export const endOfWeek = (date: CalendarDate) => addDays(startOfWeek(date), 6);
export const startOfISOWeek = (date: CalendarDate) => addDays(date, -((weekdayOf(date) + 6) % 7));
export const endOfISOWeek = (date: CalendarDate) => addDays(startOfISOWeek(date), 6);

const broadcast = (month: CalendarDate) => monthDates(month, { broadcastCalendar: true });
export const getBroadcastWeeksInMonth = (month: CalendarDate, _lib: DateLib) => broadcast(month).length / 7;
export const startOfBroadcastWeek = (month: CalendarDate, _lib: DateLib) => broadcast(month)[0];
export const endOfBroadcastWeek = (month: CalendarDate, _lib: DateLib) => broadcast(month).at(-1);

export function calculateFocusTarget(days: CalendarDay[], modifiersOf: (day: CalendarDay) => Modifiers, isSelected: (date: CalendarDate) => boolean, last?: CalendarDay) {
  const cells = days.map((day) => {
    const modifiers = modifiersOf(day);
    const { disabled, hidden, outside } = modifiers;
    return { date: day.date, month: day.displayMonth, focusable: !disabled && !hidden && !outside, modifiers: { ...modifiers, selected: isSelected(day.date) } };
  });
  return days[focusTarget(cells, last && last.date + last.displayMonth)];
}

export function createGetModifiers(_days: CalendarDay[], props: Bounds & { disabled: Rules; hidden: Rules; modifiers: Record<string, Rules>; showOutsideDays: boolean; today: CalendarDate }, lib: DateLib) {
  return ({ date, displayMonth }: CalendarDay) => selectionModifiers(date, dayModifiers(date, displayMonth, { ...lib.system, ...props }, props.today), null, props.today);
}

export const getDates = (months: CalendarDate[], max: CalendarDate | undefined, { fixedWeeks, ISOWeek }: Options, lib: DateLib) => {
  const system = { ...lib.system, fixedWeeks, ISOWeek };
  const [first] = monthDates(months[0] as string, system);
  const last = monthDates(months.at(-1) as string, system).at(-1) as string;
  const dates: CalendarDate[] = [];
  for (let date = first as string; date <= (max && max < last ? max : last); date = addDays(date, 1)) dates.push(date);
  return dates;
};

export const getDisplayMonths = (first: CalendarDate, end: CalendarDate | undefined, { numberOfMonths = 1 }: Options, _lib: DateLib) =>
  monthsFrom(first, numberOfMonths, false).filter((month) => !end || month <= end);

export function getFocusableDate(by: MoveBy, direction: MoveFocusDir, date: CalendarDate, startMonth: CalendarDate | undefined, endMonth: CalendarDate | undefined, { ISOWeek }: Options, lib: DateLib) {
  return set(nextFocus(date, by, way(direction), { ...lib.system, startMonth, endMonth, ISOWeek }));
}

export function getNextFocus(by: MoveBy, direction: MoveFocusDir, from: CalendarDay, startMonth: CalendarDate | undefined, endMonth: CalendarDate | undefined, props: { disabled: Rules; hidden: Rules }, lib: DateLib) {
  const date = nextFocus(from.date, by, way(direction), { ...lib.system, ...props, startMonth, endMonth });
  return date ? new CalendarDay(date, startOfMonth(date)) : undefined;
}

export const getFormatters = (formatters: Formatters = {}) => formattersOf(formatters);
export const getInitialMonth = ({ month, defaultMonth, today: now, ...paging }: Options, _lib: DateLib) => firstMonth(month ?? defaultMonth ?? now ?? today(), paging);

export function getNavMonths({ startMonth, endMonth, fromYear, toYear, captionLayout = "", today: now = today() }: Options, _lib: DateLib) {
  const years = captionLayout === "dropdown" || captionLayout === "dropdown-years";
  const { start, end } = boundsFrom({ fromYear, toYear });
  const bounds = boundsOf(startMonth ?? start, endMonth ?? end, years, now);
  return [bounds.startMonth, bounds.endMonth];
}

export const getNextMonth = (first: CalendarDate, endMonth: CalendarDate | undefined, paging: Options, _lib: DateLib) => set(turnMonth(first, 1, { ...paging, endMonth }));
export const getPreviousMonth = (first: CalendarDate, startMonth: CalendarDate | undefined, paging: Options, _lib: DateLib) => set(turnMonth(first, -1, { ...paging, startMonth }));

export const getMonthOptions = (month: CalendarDate, startMonth: CalendarDate | undefined, endMonth: CalendarDate | undefined, _formatters: unknown, lib: DateLib) =>
  monthOptions(month, { startMonth, endMonth }, lib.system).map((option, value) => ({ ...option, value }));

export function getYearOptions(startMonth: CalendarDate | undefined, endMonth: CalendarDate | undefined, _formatters: unknown, lib: DateLib) {
  const options = yearOptions({ startMonth, endMonth }, lib.system);
  return options.length > 0 ? options.map((option) => ({ ...option, value: Number(option.value) })) : undefined;
}

export const getWeekdays = (lib: DateLib, ISOWeek?: boolean) => {
  const first = weekOf("2024-05-15", { ...lib.system, ISOWeek });
  return Array.from({ length: 7 }, (_, index) => addDays(first, index));
};

export const getStyleForModifiers = (modifiers: Modifiers, _base: object, styles: Record<string, string>) =>
  joined(Object.keys(modifiers).filter((name) => modifiers[name]), styles, "; ");

export const addToRange = (date: CalendarDate, range?: DateRange, min?: number, max?: number, required?: boolean) => set(extend(date, range, min, max, required));
export const dateMatchModifiers = (date: CalendarDate, rules: Rules, _lib: DateLib) => matches(date, rules);
export const rangeContainsModifiers = (range: { from: CalendarDate; to: CalendarDate }, rules: Rules, _lib: DateLib) => rangeMatches(range, rules);
export const rangeContainsDayOfWeek = (range: { from: CalendarDate; to: CalendarDate }, dayOfWeek: number | number[], _lib: DateLib) => rangeMatches(range, { dayOfWeek });
export const rangeIncludesDate = (range: DateRange, date: CalendarDate, excludeEnds?: boolean) => inRange(range, date, excludeEnds);
export const rangeOverlaps = (left: { from: CalendarDate; to: CalendarDate }, right: { from: CalendarDate; to: CalendarDate }, _lib: DateLib) => rangeMatches(left, right);

export const formatCaption = (month: CalendarDate, options: System = {}, lib = defaultDateLib) => caption(month, { ...lib.system, ...options });
export const formatDay = (date: CalendarDate) => formatNumber(dayOf(date));
export const formatMonthDropdown = (month: CalendarDate, lib = defaultDateLib) => monthOptions(month, {}, lib.system)[+month.slice(5, 7) - 1]?.label;
export const formatWeekNumber = (number: number, lib = defaultDateLib) => formatNumber(number, lib.system.numerals, 2);
export const formatWeekdayName = (date: CalendarDate, options: System = {}) => weekdayName(date, options);
export const formatYearDropdown = (year: CalendarDate, lib: DateLib) => yearOptions({ startMonth: year, endMonth: year }, lib.system)[0]?.label;

export const labelDayButton = (date: CalendarDate, modifiers: Modifiers, options: System = {}) => dayLabel(date, modifiers, options);
export const labelGridcell = (date: CalendarDate) => dayLabel(date, {}, {});
export const labelGrid = (date: CalendarDate) => caption(date, {});
export const labelWeekday = (date: CalendarDate, options: System = {}) => formatDate(date, { weekday: "long" }, options);
export const labelMonthDropdown = (_options: object) => defaultLabels.labelMonthDropdown;
export const labelYearDropdown = () => defaultLabels.labelYearDropdown;
export const labelNav = () => defaultLabels.labelNav;
export const labelNext = (_month: CalendarDate) => defaultLabels.labelNext;
export const labelPrevious = (_month: CalendarDate) => defaultLabels.labelPrevious;
export const labelWeekNumber = (number: number) => fill(defaultLabels.labelWeekNumber, number);
export const labelWeekNumberHeader = () => defaultLabels.labelWeekNumberHeader;
