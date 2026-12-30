import type { Children } from "statosphere";
import { Icon } from "../icons/icon";
import {
  type Bounds,
  boundsFrom,
  boundsOf,
  choose,
  clampMonth,
  columns,
  type DateRule,
  type Day,
  daysOf,
  firstMonth,
  type Formatters,
  formattersOf,
  type Head,
  headsOf,
  type Labels,
  isRelative,
  type Mode,
  type Modifiers,
  modifiersOf,
  monthOptions,
  monthsFrom,
  type MoveBy,
  nextFocus,
  type Option,
  resolve,
  resolveAll,
  rows,
  type Selected,
  type System,
  turnMonth,
  type Weekday,
  weekdaysOf,
  type Write,
  yearOptions,
} from "../lib/calendar";
import type { TurnNames } from "../lib/calendar-animation";
import { labelsOf } from "../lib/calendar-labels";
import { cn } from "../lib/cn";
import { addMonths, type CalendarDate, type DateFormat, type DateRange, formatDate, startOfMonth, today as visitorsToday } from "../lib/dates";
import type { Props } from "../lib/props";
import { type ButtonProps, buttonVariants } from "./button";

const parts = [
  "root", "chevron", "day", "day_button", "caption_label", "dropdowns", "dropdown", "dropdown_root", "footer", "month_grid", "month_caption",
  "months_dropdown", "month", "months", "nav", "button_next", "button_previous", "week", "weeks", "weekday", "weekdays", "week_number",
  "week_number_header", "years_dropdown", "disabled", "hidden", "outside", "focused", "today", "range_end", "range_middle", "range_start", "selected",
  "caption_after_enter", "caption_after_exit", "caption_before_enter", "caption_before_exit", "weeks_after_enter", "weeks_after_exit", "weeks_before_enter", "weeks_before_exit",
] as const;

type Part = (typeof parts)[number];
export type ClassNames = Record<Part, string>;

export const getDefaultClassNames = (): ClassNames => Object.fromEntries(parts.map((part) => [part, `rdp-${part}`])) as ClassNames;

type DayEvent<E> = (date: CalendarDate, modifiers: Modifiers, event: E) => void;

type Choice<M, Value, Required extends boolean> = {
  mode: M;
  required?: Required;
  onSelect?: (selected: Required extends true ? NonNullable<Value> : Value, date: CalendarDate, modifiers: Modifiers, event: MouseEvent) => void;
} & (Required extends true ? { required: true; selected: Value | null | undefined } : { selected?: Value | null });

type Several = { min?: number; max?: number };
type Ranged = Several & { excludeDisabled?: boolean };

export type CalendarSelection =
  | (Choice<"single", CalendarDate | null, false> & { min?: undefined; max?: undefined; excludeDisabled?: undefined })
  | (Choice<"single", CalendarDate | null, true> & { min?: undefined; max?: undefined; excludeDisabled?: undefined })
  | (Choice<"multiple", CalendarDate[] | null, false> & Several & { excludeDisabled?: undefined })
  | (Choice<"multiple", CalendarDate[] | null, true> & Several & { excludeDisabled?: undefined })
  | (Choice<"range", DateRange | null, false> & Ranged)
  | (Choice<"range", DateRange | null, true> & Ranged)
  | { mode?: undefined; required?: undefined; selected?: undefined; onSelect?: undefined; min?: undefined; max?: undefined; excludeDisabled?: undefined };

export type CalendarProps = CalendarSelection & CalendarOptions;

export type CalendarOptions = Omit<Props<"div">, "onSelect" | "hidden"> &
  System &
  {
    disabled?: DateRule | DateRule[];
    hidden?: DateRule | DateRule[];
    modifiers?: Record<string, DateRule | DateRule[]>;
    notes?: Record<string, DateRule | DateRule[]>;
    dayButton?: (props: CalendarDayButtonProps) => ReturnType<typeof CalendarDayButton>;
    modifiersClassNames?: Record<string, string>;
    modifiersStyles?: Record<string, string>;
    today?: CalendarDate;
    timeZone?: string;
    month?: CalendarDate;
    defaultMonth?: CalendarDate;
    startMonth?: CalendarDate;
    endMonth?: CalendarDate;
    fromMonth?: CalendarDate;
    toMonth?: CalendarDate;
    fromYear?: number;
    toYear?: number;
    numberOfMonths?: number;
    reverseMonths?: boolean;
    pagedNavigation?: boolean;
    disableNavigation?: boolean;
    hideNavigation?: boolean;
    navLayout?: "around" | "after";
    captionLayout?: "label" | "dropdown" | "dropdown-months" | "dropdown-years";
    fixedWeeks?: boolean;
    hideWeekdays?: boolean;
    showOutsideDays?: boolean;
    showWeekNumber?: boolean;
    autoFocus?: boolean;
    animate?: boolean;
    buttonVariant?: ButtonProps["variant"];
    classNames?: Partial<ClassNames>;
    styles?: Partial<ClassNames>;
    labels?: Labels;
    formatters?: Formatters;
    formatMonthCaption?: Write;
    formatDay?: Write;
    formatWeekdayName?: Write;
    formatWeekNumber?: Write<number>;
    formatMonthDropdown?: Write;
    formatYearDropdown?: Write;
    footer?: Children;
    onMonthChange?: (month: CalendarDate) => void;
    onNextClick?: (month: CalendarDate) => void;
    onPrevClick?: (month: CalendarDate) => void;
    onDayClick?: DayEvent<MouseEvent>;
    onDayFocus?: DayEvent<FocusEvent>;
    onDayBlur?: DayEvent<FocusEvent>;
    onDayKeyDown?: DayEvent<KeyboardEvent>;
    onDayMouseEnter?: DayEvent<MouseEvent>;
    onDayMouseLeave?: DayEvent<MouseEvent>;
  };

const flag = (on: boolean) => (on ? "true" : undefined);
const moves: Record<string, [MoveBy, 1 | -1]> = {
  ArrowLeft: ["day", -1],
  ArrowRight: ["day", 1],
  ArrowDown: ["week", 1],
  ArrowUp: ["week", -1],
  PageUp: ["month", -1],
  PageDown: ["month", 1],
  Home: ["startOfWeek", -1],
  End: ["endOfWeek", 1],
};

const Chevron = ({ to, look = "" }: { to: "left" | "right" | "down"; look?: string }) =>
  to === "left" ? (
    <Icon lucide="ChevronLeftIcon" tabler="IconChevronLeft" hugeicons="ArrowLeftIcon" phosphor="CaretLeftIcon" remixicon="RiArrowLeftSLine" class={cn("cn-rtl-flip size-4", look)} />
  ) : to === "right" ? (
    <Icon lucide="ChevronRightIcon" tabler="IconChevronRight" hugeicons="ArrowRightIcon" phosphor="CaretRightIcon" remixicon="RiArrowRightSLine" class={cn("cn-rtl-flip size-4", look)} />
  ) : (
    <Icon lucide="ChevronDownIcon" tabler="IconChevronDown" hugeicons="ArrowDownIcon" phosphor="CaretDownIcon" remixicon="RiArrowDownSLine" class={cn("size-4", look)} />
  );

function TurnButton({ month, to, label, look, css, chevron, onTurn }: { css: string | undefined; month: string; to: "left" | "right"; label: string; look: string; chevron: string; onTurn: (month: string) => void }) {
  return (
    <button type="button" class={look} style={css} tabindex={month ? undefined : -1} aria-disabled={month ? undefined : "true"} aria-label={label} onClick={() => month && onTurn(month)}>
      <Chevron to={to} look={chevron} />
    </button>
  );
}

function CalendarSelect({ options, value, label, look, disabled, classes, styles, onPick }: { styles: Partial<ClassNames>; options: Option[]; value: string; label: string; look: string; disabled: boolean; classes: ClassNames; onPick: (value: string) => void }) {
  const shown = $derived(options.find((option) => option.value === value)?.label ?? "");
  return (
    <span data-disabled={`${disabled}`} class={classes.dropdown_root} style={styles.dropdown_root}>
      <select class={`${classes.dropdown} ${look}`} style={styles.dropdown} aria-label={label} disabled={disabled} value={value} onChange={(event) => onPick(event.currentTarget.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>
        ))}
      </select>
      <span class={classes.caption_label} style={styles.caption_label} aria-hidden="true">
        <span>{shown}</span>
        <Chevron to="down" look={classes.chevron} />
      </span>
    </span>
  );
}

interface MonthProps {
  index: number;
  last: boolean;
  days: Day[];
  heads: Head[];
  weekdays: Weekday[];
  years: Option[];
  bounds: Bounds;
  system: System;
  previous: string;
  next: string;
  classes: ClassNames;
  styles: Partial<ClassNames>;
  labels: Required<Labels>;
  monthFormat: DateFormat;
  formatMonthDropdown?: Write;
  interactive: boolean;
  noted: boolean;
  plain: boolean;
  dayLook: string;
  dayButton?: CalendarOptions["dayButton"];
  many: boolean;
  captionLayout: string;
  navLayout: string;
  still: boolean;
  weekNumbers: boolean;
  weekdayRow: boolean;
  weekNumberHeader: string;
  animate: boolean;
  onTurn: (month: string) => void;
  onMonth: (index: number, month: string) => void;
  onYear: (index: number, year: string) => void;
  onPick: (index: number, event: MouseEvent) => void;
  onEnter: (index: number, event: FocusEvent) => void;
  onLeave: (index: number, event: FocusEvent) => void;
  onKey: (index: number, event: KeyboardEvent) => void;
  onOver: (index: number, event: MouseEvent) => void;
  onOut: (index: number, event: MouseEvent) => void;
}

const dayBase =
  "cn-calendar-day-button relative isolate z-10 flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-1 border-0 leading-none font-normal group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:border-ring group-data-[focused=true]/day:ring-[3px] group-data-[focused=true]/day:ring-ring/50 data-[range-end=true]:rounded-(--cell-radius) data-[range-end=true]:rounded-e-(--cell-radius) data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-muted data-[range-middle=true]:text-foreground data-[range-start=true]:rounded-(--cell-radius) data-[range-start=true]:rounded-s-(--cell-radius) data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground dark:hover:text-foreground [&>span]:text-xs [&>span]:opacity-70";

const dayClass = [buttonVariants({ variant: "ghost", size: "icon" }), dayBase];

export type CalendarDayButtonProps = Props<"button"> & { day: Day; modifiers: Record<string, boolean> };

export function CalendarDayButton({ day, modifiers, class: look, children, type = "button", ...props }: CalendarDayButtonProps) {
  return (
    <button
      type={type}
      data-day={day.stamp}
      data-selected-single={day.single}
      data-range-start={day.start}
      data-range-end={day.end}
      data-range-middle={day.middle}
      class={cn(dayClass, look)}
      {...props}
    >
      {children}
    </button>
  );
}

function CalendarMonth({ index, last, days, heads, weekdays, years, bounds, system, previous, next, classes, styles, labels, monthFormat, formatMonthDropdown, interactive, noted, plain, dayLook, dayButton: DayButton = CalendarDayButton, many, captionLayout, navLayout, still, weekNumbers, weekdayRow, weekNumberHeader, animate, onTurn, onMonth, onYear, onPick, onEnter, onLeave, onKey, onOver, onOut }: MonthProps) {
  const names = captionLayout === "dropdown" || captionLayout === "dropdown-months";
  const numbers = captionLayout === "dropdown" || captionLayout === "dropdown-years";
  const month = $derived(heads[index]!.month);
  const options = $derived(monthOptions(month, bounds, system, monthFormat, formatMonthDropdown));
  const year = $derived(formatDate(month, { year: "numeric" }, { calendar: system.calendar }));
  return (
    <div data-animated-month={animate ? "true" : undefined} class={classes.month} style={styles.month} hidden={heads[index]!.rows === 0}>
      {navLayout === "around" && index === 0 && (
        <TurnButton month={previous} to="left" label={labels.labelPrevious} look={classes.button_previous} css={styles.button_previous} chevron={classes.chevron} onTurn={onTurn} />
      )}
      <div data-animated-caption={animate ? "true" : undefined} class={classes.month_caption} style={styles.month_caption}>
        {captionLayout === "label" ? (
          <span class={classes.caption_label} style={styles.caption_label} role="status" aria-live="polite">{heads[index]!.label}</span>
        ) : (
          <div class={classes.dropdowns} style={styles.dropdowns}>
            {names ? (
              <CalendarSelect options={options} value={month} label={labels.labelMonthDropdown} look={classes.months_dropdown} disabled={still} classes={classes} styles={styles} onPick={(value) => onMonth(index, value)} />
            ) : (
              <span>{heads[index]!.monthText}</span>
            )}
            {numbers ? (
              <CalendarSelect options={years} value={year} label={labels.labelYearDropdown} look={classes.years_dropdown} disabled={still} classes={classes} styles={styles} onPick={(value) => onYear(index, value)} />
            ) : (
              <span>{heads[index]!.yearText}</span>
            )}
            <span class="sr-only" role="status" aria-live="polite">{heads[index]!.label}</span>
          </div>
        )}
      </div>
      {navLayout === "around" && last && (
        <TurnButton month={next} to="right" label={labels.labelNext} look={classes.button_next} css={styles.button_next} chevron={classes.chevron} onTurn={onTurn} />
      )}
      {navLayout === "after" && last && <CalendarNav animate={animate} previous={previous} next={next} classes={classes} styles={styles} labels={labels} onTurn={onTurn} />}
      <table role="grid" aria-multiselectable={many} aria-label={heads[index]!.label} class={classes.month_grid} style={styles.month_grid}>
        {weekdayRow && (
          <thead data-animated-weekdays={animate ? "true" : undefined} aria-hidden="true">
            <tr class={classes.weekdays} style={styles.weekdays}>
              {weekNumbers && <th aria-label={labels.labelWeekNumberHeader} class={classes.week_number_header} style={styles.week_number_header} scope="col">{weekNumberHeader}</th>}
              {columns.map((column) => (
                <th class={classes.weekday} style={styles.weekday} scope="col" aria-label={weekdays[column]!.label}>{weekdays[column]!.text}</th>
              ))}
            </tr>
          </thead>
        )}
        <tbody data-animated-weeks={animate ? "true" : undefined} class={classes.weeks} style={styles.weeks}>
          {rows.map((row) => (
            <tr class={classes.week} style={styles.week} hidden={row >= heads[index]!.rows}>
              {weekNumbers && (
                <td class={classes.week_number} style={styles.week_number} scope="row" role="rowheader" aria-label={heads[index]!.numberLabels[row] ?? ""}>
                  <div class="flex size-(--cell-size) items-center justify-center text-center">{heads[index]!.numbers[row] ?? ""}</div>
                </td>
              )}
              {columns.map((column) => index * 42 + row * 7 + column).map((at) => (
                <td
                  class={days[at]!.look}
                  style={days[at]!.css}
                  role="gridcell"
                  aria-selected={days[at]!.selected ? "true" : undefined}
                  aria-label={interactive || days[at]!.hidden ? undefined : days[at]!.label}
                  data-day={days[at]!.date}
                  data-month={days[at]!.outside ? days[at]!.date.slice(0, 7) : undefined}
                  data-selected={flag(days[at]!.selected)}
                  data-disabled={flag(days[at]!.disabled)}
                  data-hidden={flag(days[at]!.hidden)}
                  data-outside={flag(days[at]!.outside)}
                  data-focused={flag(days[at]!.focused)}
                  data-today={flag(days[at]!.today)}
                >
                  {interactive ? (
                    plain ? (
                      <button
                        type="button"
                        class={dayLook} style={styles.day_button}
                        hidden={days[at]!.hidden}
                        disabled={days[at]!.disabled}
                        tabindex={days[at]!.tab ? 0 : -1}
                        aria-label={days[at]!.label}
                        data-day={days[at]!.stamp}
                        data-selected-single={days[at]!.single}
                        data-range-start={days[at]!.start}
                        data-range-end={days[at]!.end}
                        data-range-middle={days[at]!.middle}
                        onClick={(event) => onPick(at, event)}
                        onFocus={(event) => onEnter(at, event)}
                        onBlur={(event) => onLeave(at, event)}
                        onKeyDown={(event) => onKey(at, event)}
                        onMouseEnter={(event) => onOver(at, event)}
                        onMouseLeave={(event) => onOut(at, event)}
                      >
                        {days[at]!.text}
                      </button>
                    ) : (
                      <DayButton
                        day={days[at]!}
                        modifiers={days[at]!.modifiers}
                        class={classes.day_button} style={styles.day_button}
                        hidden={days[at]!.hidden}
                        disabled={days[at]!.disabled}
                        tabindex={days[at]!.tab ? 0 : -1}
                        aria-label={days[at]!.label}
                        onClick={(event) => onPick(at, event)}
                        onFocus={(event) => onEnter(at, event)}
                        onBlur={(event) => onLeave(at, event)}
                        onKeyDown={(event) => onKey(at, event)}
                        onMouseEnter={(event) => onOver(at, event)}
                        onMouseLeave={(event) => onOut(at, event)}
                      >
                        <b class="[font-weight:inherit]">{days[at]!.text}</b>
                        {noted && <span hidden={!days[at]!.note}>{days[at]!.note}</span>}
                      </DayButton>
                    )
                  ) : (
                    <span hidden={days[at]!.hidden}>{days[at]!.text}</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CalendarNav({ previous, next, classes, styles, labels, animate, onTurn }: { styles: Partial<ClassNames>; animate: boolean; previous: string; next: string; classes: ClassNames; labels: Required<Labels>; onTurn: (month: string) => void }) {
  return (
    <nav data-animated-nav={animate ? "true" : undefined} class={classes.nav} style={styles.nav} aria-label={labels.labelNav}>
      <TurnButton month={previous} to="left" label={labels.labelPrevious} look={classes.button_previous} css={styles.button_previous} chevron={classes.chevron} onTurn={onTurn} />
      <TurnButton month={next} to="right" label={labels.labelNext} look={classes.button_next} css={styles.button_next} chevron={classes.chevron} onTurn={onTurn} />
    </nav>
  );
}

const classesOf = (captionLayout: string, showWeekNumber: boolean, variant: ButtonProps["variant"], own: Partial<ClassNames>): ClassNames => {
  const names = getDefaultClassNames();
  const turn = [buttonVariants({ variant }), "size-(--cell-size) p-0 select-none aria-disabled:opacity-50"];
  return {
    ...names,
    root: cn("w-fit", names.root),
    months: cn("relative flex flex-col gap-4 md:flex-row", names.months),
    month: cn("flex w-full flex-col gap-4", names.month),
    nav: cn("absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1", names.nav),
    button_previous: cn(turn, names.button_previous),
    button_next: cn(turn, names.button_next),
    month_caption: cn("flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)", names.month_caption),
    dropdowns: cn("flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-sm font-medium", names.dropdowns),
    dropdown_root: cn("cn-calendar-dropdown-root relative rounded-(--cell-radius)", names.dropdown_root),
    dropdown: cn("absolute inset-0 bg-popover opacity-0", names.dropdown),
    caption_label: cn(
      "font-medium select-none",
      captionLayout === "label"
        ? "cn-calendar-caption text-sm"
        : "cn-calendar-caption-label flex items-center gap-1 rounded-(--cell-radius) text-sm [&>svg]:size-3.5 [&>svg]:text-muted-foreground",
      names.caption_label,
    ),
    month_grid: cn("w-full border-collapse", names.month_grid),
    weekdays: cn("flex", names.weekdays),
    weekday: cn("flex-1 rounded-(--cell-radius) text-[0.8rem] font-normal text-muted-foreground select-none", names.weekday),
    week: cn("mt-2 flex w-full", names.week),
    week_number_header: cn("w-(--cell-size) select-none", names.week_number_header),
    week_number: cn("text-[0.8rem] text-muted-foreground select-none", names.week_number),
    day: cn(
      "group/day relative aspect-square h-full w-full rounded-(--cell-radius) p-0 text-center select-none [&:last-child[data-selected=true]_[data-day]]:rounded-e-(--cell-radius)",
      showWeekNumber
        ? "[&:nth-child(2)[data-selected=true]_[data-day]]:rounded-s-(--cell-radius)"
        : "[&:first-child[data-selected=true]_[data-day]]:rounded-s-(--cell-radius)",
      names.day,
    ),
    range_start: cn("relative isolate z-0 rounded-s-(--cell-radius) bg-muted after:absolute after:inset-y-0 after:end-0 after:w-4 after:bg-muted", names.range_start),
    range_middle: cn("rounded-none", names.range_middle),
    range_end: cn("relative isolate z-0 rounded-e-(--cell-radius) bg-muted after:absolute after:inset-y-0 after:start-0 after:w-4 after:bg-muted", names.range_end),
    today: cn("rounded-(--cell-radius) bg-muted text-foreground data-[selected=true]:rounded-none", names.today),
    outside: cn("text-muted-foreground aria-selected:text-muted-foreground", names.outside),
    disabled: cn("text-muted-foreground opacity-50", names.disabled),
    hidden: cn("invisible", names.hidden),
    ...own,
    day_button: cn(names.day, own.day_button),
  };
};

const without = (names: string, others: string) => names.split(" ").filter((name) => !others.split(" ").includes(name)).join(" ");
const flags = ["day", "disabled", "hidden", "outside", "focused", "today", "range_end", "range_middle", "range_start", "selected"] as const;

export function Calendar({
  mode,
  selected = null,
  onSelect,
  required = false,
  min = 0,
  max = 0,
  excludeDisabled = false,
  disabled = [],
  hidden = [],
  modifiers = {},
  notes = {},
  dayButton,
  modifiersClassNames = {},
  modifiersStyles = {},
  today: fixedToday = "",
  timeZone = "",
  month: given = "",
  defaultMonth = "",
  startMonth: givenStart = "",
  endMonth: givenEnd = "",
  fromMonth = "",
  toMonth = "",
  fromYear,
  toYear,
  numberOfMonths = 1,
  reverseMonths = false,
  pagedNavigation = false,
  disableNavigation = false,
  hideNavigation = false,
  navLayout,
  captionLayout = "label",
  fixedWeeks = false,
  hideWeekdays = false,
  showOutsideDays = true,
  showWeekNumber = false,
  autoFocus = false,
  animate = false,
  buttonVariant = "ghost",
  classNames = {},
  styles = {},
  labels: ownLabels = {},
  formatters: ownFormatters = {},
  formatMonthCaption,
  formatDay,
  formatWeekdayName,
  formatWeekNumber,
  formatMonthDropdown,
  formatYearDropdown,
  footer,
  children,
  locale = "en-US",
  calendar = "gregory",
  numerals = "latn",
  weekStartsOn,
  firstWeekContainsDate,
  ISOWeek,
  broadcastCalendar,
  onMonthChange,
  onNextClick,
  onPrevClick,
  onDayClick,
  onDayFocus,
  onDayBlur,
  onDayKeyDown,
  onDayMouseEnter,
  onDayMouseLeave,
  class: look = "",
  ...props
}: CalendarProps) {
  let own = $state<Selected>(selected);
  let first = $state("");
  let now = $state(fixedToday);
  let focused = $state("");
  let last = $state("");
  const root = $ref<HTMLDivElement>();
  const classes = classesOf(captionLayout, showWeekNumber, buttonVariant, classNames);
  const labels = { ...labelsOf(locale), ...ownLabels };
  const turnNames = Object.fromEntries(parts.slice(-8).map((part) => [part, classes[part]])) as TurnNames;
  const dayStyles: Record<string, string> = { ...styles, ...modifiersStyles };
  const looks: Record<string, string> = { ...Object.fromEntries(flags.map((name) => [name, name === "day" ? classes.day : without(classes[name], classes.day)])), ...modifiersClassNames };
  const formatters = formattersOf(ownFormatters);
  const yearFormat = formatters.formatYearDropdown ?? null;
  const numberText = formatters.formatWeekNumber ?? "{}";
  const dayFormat = formatters.formatDay ?? null;
  const choice = mode ?? null;
  const controlled = onSelect !== undefined;
  const captionFormat = formatters.formatCaption ?? null;
  const years = captionLayout === "dropdown" || captionLayout === "dropdown-years";
  const interactive = mode !== undefined || onDayClick !== undefined;
  const noted = Object.keys(notes).length > 0;
  const monthFormat = formatters.formatMonthDropdown ?? { month: "short" };
  const floating = $derived(!fixedToday && isRelative(given || defaultMonth || "today"));
  const system: System = { locale, calendar, numerals, weekStartsOn, firstWeekContainsDate, ISOWeek, broadcastCalendar };
  const weekdays = weekdaysOf(system, formatters, formatWeekdayName);

  const { start: earliest, end: latest } = boundsFrom({ fromMonth, toMonth, fromYear, toYear });

  const startMonth = $derived(givenStart || earliest);
  const endMonth = $derived(givenEnd || latest);
  const chosen = $derived(resolveAll(controlled ? selected : own, now));
  const clock = $derived(now || visitorsToday(timeZone));
  const bounds = $derived(boundsOf(startMonth && resolve(startMonth, clock), endMonth && resolve(endMonth, clock), years, clock, calendar));
  const paging = $derived({ ...bounds, numberOfMonths, pagedNavigation, disableNavigation, calendar });
  const shown = $derived(given ? firstMonth(resolve(given, clock), paging) : first || firstMonth(resolve(defaultMonth || "today", clock), paging));
  const months = $derived(monthsFrom(shown, numberOfMonths, reverseMonths, calendar));
  const grid = $derived({ ...bounds, system, fixedWeeks, showOutsideDays, disabled, hidden, modifiers, notes });
  const heads = $derived(headsOf(months, bounds, system, fixedWeeks, labels, captionFormat, monthFormat, numberText, formatMonthCaption, formatWeekNumber));
  const days = $derived(daysOf(months, grid, choice ? chosen : null, now, focused, last, looks, dayStyles, labels, dayFormat, formatDay));
  const yearList = $derived(years ? yearOptions(bounds, system, yearFormat, formatYearDropdown) : []);
  const previous = $derived(turnMonth(shown, -1, paging));
  const next = $derived(turnMonth(shown, 1, paging));

  const modifiersAt = (day: Day) => modifiersOf(day.date, day.month, grid, choice ? chosen : null, now, focused);

  function go(to: CalendarDate) {
    if (disableNavigation) return;
    first = clampMonth(to, paging);
    onMonthChange?.(first);
  }

  function turn(to: string) {
    const forward = to > shown;
    go(to);
    if (forward) onNextClick?.(to);
    else onPrevClick?.(to);
  }

  function pick(index: number, event: MouseEvent) {
    const day = days[index]!;
    const all = modifiersAt(day);
    focused = day.date + day.month;
    if (choice) {
      const before = chosen;
      const after = choose(day.date, before, { mode: choice, required, min, max, excludeDisabled, disabled }, now);
      if (choice !== "multiple" || after !== before) {
        own = after;
        onSelect?.(after as never, day.date, all, event);
      }
    }
    onDayClick?.(day.date, all, event);
  }

  function move(index: number, event: KeyboardEvent) {
    const day = days[index]!;
    const found = moves[event.key];
    if (found) {
      event.preventDefault();
      event.stopPropagation();
      const sideways = event.key === "ArrowLeft" || event.key === "ArrowRight";
      const direction = sideways && root.matches(":dir(rtl)") ? -found[1] : found[1];
      const by = found[0] === "month" && event.shiftKey ? "year" : found[0];
      const to = nextFocus(day.date, by, direction as 1 | -1, { ...system, ...bounds, disabled, hidden, now });
      if (to) {
        const home = startOfMonth(to, calendar);
        if (!months.includes(home)) go(to);
        focused = to + home;
      }
    }
    onDayKeyDown?.(day.date, modifiersAt(day), event);
  }

  function enter(index: number, event: FocusEvent) {
    const day = days[index]!;
    focused = day.date + day.month;
    onDayFocus?.(day.date, modifiersAt(day), event);
  }

  function leave(index: number, event: FocusEvent) {
    const day = days[index]!;
    last = focused;
    focused = "";
    onDayBlur?.(day.date, modifiersAt(day), event);
  }

  $effect(() => {
    now = fixedToday || visitorsToday(timeZone);
  });

  $effect(() => {
    const [month, all, still] = [shown, days, focused !== ""];
    if (animate && all.length > 0) void import("../lib/calendar-animation").then(({ animateTurn }) => animateTurn(root, month, turnNames, still));
  });

  $client(() => {
    const target = days.find((day) => day.tab);
    if (autoFocus && target) focused = target.date + target.month;
  });

  $effect(() => {
    if (focused) root.querySelector<HTMLElement>("td[data-focused] button")?.focus();
  });

  return (
    <div
      ref={root}
      data-slot="calendar"
      data-mode={mode}
      data-required={required || undefined}
      data-multiple-months={numberOfMonths > 1 ? "true" : undefined}
      data-week-numbers={showWeekNumber ? "true" : undefined}
      data-broadcast-calendar={broadcastCalendar ? "true" : undefined}
      data-nav-layout={navLayout}
      class={cn(
        classes.root,
        "cn-calendar group/calendar bg-background in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent",
        "rtl:**:[.rdp-button\\_next>svg]:rotate-180 rtl:**:[.rdp-button\\_previous>svg]:rotate-180",
        "[@media(scripting:enabled)]:data-pending:*:invisible",
        look,
      )}
      {...props}
      data-pending={floating && now === "" ? "" : undefined}
    >
      <div class={classes.months} style={styles.months}>
        {!hideNavigation && !navLayout && <CalendarNav animate={animate} previous={previous} next={next} classes={classes} styles={styles} labels={labels} onTurn={turn} />}
        {Array.from({ length: numberOfMonths }, (_, index) => index).map((index) => (
          <CalendarMonth
            index={index}
            last={index === numberOfMonths - 1}
            days={days}
            heads={heads}
            weekdays={weekdays}
            years={yearList}
            bounds={bounds}
            system={system}
            previous={previous}
            next={next}
            classes={classes}
            styles={styles}
            labels={labels}
            monthFormat={monthFormat}
            formatMonthDropdown={formatMonthDropdown}
            interactive={interactive}
            noted={noted}
            plain={!noted && !dayButton}
            dayLook={cn(dayClass, classes.day_button)}
            dayButton={dayButton}
            many={mode === "multiple" || mode === "range"}
            captionLayout={captionLayout}
            navLayout={hideNavigation ? "" : (navLayout ?? "")}
            still={disableNavigation}
            weekNumbers={showWeekNumber}
            weekdayRow={!hideWeekdays}
            weekNumberHeader={formatters.formatWeekNumberHeader ?? ""}
            animate={animate}
            onTurn={turn}
            onMonth={(at, value) => go(addMonths(value, -at, calendar))}
            onYear={(at, value) => go(addMonths(months[at]!, (Number(value) - Number(formatDate(months[at]!, { year: "numeric" }))) * 12 - at, calendar))}
            onPick={pick}
            onEnter={enter}
            onLeave={leave}
            onKey={move}
            onOver={(at, event) => onDayMouseEnter?.(days[at]!.date, modifiersAt(days[at]!), event)}
            onOut={(at, event) => onDayMouseLeave?.(days[at]!.date, modifiersAt(days[at]!), event)}
          />
        ))}
      </div>
      {(footer || children) && (
        <div class={classes.footer} style={styles.footer} role="status" aria-live="polite">{footer ?? children}</div>
      )}
    </div>
  );
}
