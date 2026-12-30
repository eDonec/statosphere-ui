import { Calendar, CalendarDayButton, type CalendarDayButtonProps, getDefaultClassNames } from "@statosphere/ui/calendar";
import { record } from "../record";

const range = { from: "2020-06-15", to: "2020-06-19" };
const modules = Object.fromEntries(Object.keys(getDefaultClassNames()).map((part) => [part, `module_${part}`]));
const june = { month: "2022-06-01", today: "2022-06-10" };

export const Plain = () => <Calendar data-testid="test" />;
export const Styled = () => <Calendar data-testid="test" class="custom-class" numberOfMonths={2} showWeekNumber style="color: red" />;
export const Rtl = () => <Calendar dir="rtl" locale="ar-SA" />;
export const Today = () => <Calendar mode="single" today="2024-02-04" />;
export const TodayDisabled = () => <Calendar mode="single" disabled="2024-02-04" />;
export const Single = () => <Calendar mode="single" />;
export const SingleRequired = () => <Calendar mode="single" required selected={null} />;
export const Multiple = () => <Calendar mode="multiple" />;
export const MultipleMinMax = () => <Calendar mode="multiple" selected={["2021-11-10", "2021-11-11"]} min={2} max={5} />;
export const Range = () => <Calendar id="test" mode="range" defaultMonth="2020-06-15" selected={range} />;
export const RangeMinMax = () => <Calendar mode="range" min={1} max={6} />;
export const Hover = () => (
  <Calendar
    mode="single"
    today="2024-02-04"
    onDayMouseEnter={(date, modifiers) => record("enter", date, modifiers.today)}
    onDayMouseLeave={(date, modifiers) => record("leave", date, modifiers.today)}
  />
);
export const Around = () => <Calendar today="2024-02-04" navLayout="around" data-testid="test" />;
export const After = () => <Calendar today="2024-02-04" navLayout="after" data-testid="test" />;
export const ContainerAttributes = () => <Calendar id="testId" class="testClass" data-test="testData" title="foo_title" lang="it" data-testid="test" />;
export const DefaultMonth = () => <Calendar defaultMonth="1979-09-01" />;
export const Disabled = () => <Calendar disableNavigation />;
export const DisabledSelectedDate = () => (
  <Calendar mode="range" disabled today="2025-03-08" modifiersStyles={{ selected: "background-color: red" }} selected={{ from: "2025-03-08", to: "2025-03-11" }} />
);
export const Dropdown = () => <Calendar defaultMonth="2024-07-01" captionLayout="dropdown" startMonth="2024-07-01" endMonth="2025-10-01" formatters={{ formatMonthDropdown: { month: "long" } }} />;
export const DropdownMonths = () => <Calendar captionLayout="dropdown-months" />;
export const DropdownMultipleMonths = () => (
  <Calendar numberOfMonths={5} defaultMonth="2024-07-01" captionLayout="dropdown" startMonth="2023-07-01" endMonth="2025-10-01" formatters={{ formatMonthDropdown: { month: "long" } }} />
);
export const FixedWeeks = () => <Calendar fixedWeeks showWeekNumber />;
export const FocusRecursive = () => <Calendar today="2022-06-01" defaultMonth="2022-06-01" disabled={["2022-06-04", { after: "2022-06-26" }]} mode="single" />;
export const FocusedDisabledNav = () => <Calendar mode="single" startMonth="2024-04-01" endMonth="2024-06-15" />;
export const FromToMonth = () => <Calendar defaultMonth="2015-06-01" fromMonth="2015-06-01" toMonth="2015-11-20" />;
export const FromToYear = () => <Calendar defaultMonth="2024-01-01" fromYear={2024} toYear={2026} />;
export const InvalidMonth = () => <Calendar month="2024-06-01" captionLayout="dropdown" startMonth="2024-07-01" endMonth="2024-10-01" />;
export const Keyboard = () => <Calendar mode="single" defaultMonth={june.month} today={june.today} dir="ltr" />;
export const KeyboardRtl = () => <Calendar mode="single" defaultMonth={june.month} today={june.today} dir="rtl" />;
export const KeyboardMonday = () => <Calendar mode="single" defaultMonth={june.month} today={june.today} weekStartsOn={1} />;
export const ModifiersClassnames = () => (
  <Calendar defaultMonth="2021-06-08" modifiers={{ booked: ["2021-06-08", "2021-06-09", "2021-06-11"] }} modifiersClassNames={{ booked: "my-booked-class" }} />
);
export const ModifiersDisabled = () => <Calendar mode="range" disabled={{ dayOfWeek: [0, 6] }} />;
export const ModifiersHidden = () => <Calendar defaultMonth="2022-06-10" hidden={["2022-06-10", "2022-06-20", "2022-06-11"]} />;
export const ModifiersStyle = () => (
  <Calendar mode="single" defaultMonth="2021-06-23" modifiers={{ available: ["2021-06-23", "2021-06-24"] }} modifiersStyles={{ available: "font-weight: 900; color: lightgreen" }} />
);
export const MultipleMonths = () => <Calendar numberOfMonths={2} />;
export const MultipleMonthsPaged = () => <Calendar numberOfMonths={2} pagedNavigation />;
export const Numerals = () => <Calendar numerals="deva" locale="hi" />;
export const OutsideDays = () => <Calendar showOutsideDays today="2021-11-25" />;
export const Persian = () => <Calendar mode="single" calendar="persian" numerals="arabext" locale="fa-IR" />;
export const PersianEn = () => <Calendar showWeekNumber showOutsideDays calendar="persian" locale="en-US" numerals="latn" />;
export const Spanish = () => <Calendar locale="es" />;
export const SpanishWeekStartsOn = () => <Calendar locale="es" weekStartsOn={0} />;
export const Australian = () => <Calendar locale="en-AU" mode="single" showOutsideDays />;
export const Start = () => <Calendar animate mode="single" />;
export const Animated = () => <Calendar animate />;
export const AnimatedTwo = () => <Calendar animate numberOfMonths={2} />;
export const StartEndMonths = () => <Calendar defaultMonth="2024-01-01" startMonth="2024-01-01" endMonth="2025-12-01" />;
export const StylingCss = () => <Calendar data-testid="test" classNames={{ month_caption: "caption_aqua" }} />;
export const StylingCssModules = () => <Calendar mode="single" classNames={modules} />;
export const StylingInline = () => <Calendar styles={{ month_caption: "color: red" }} />;
export const TestCase2047 = () => <Calendar defaultMonth="2024-06-01" mode="single" required selected="2024-06-10" disabled="2024-06-10" />;
export const TestCase2389 = () => <Calendar mode="range" startMonth="2024-07-01" endMonth="2025-07-31" />;
export const TestCase2585 = () => <Calendar defaultMonth="2026-02-01" showOutsideDays showWeekNumber fixedWeeks numberOfMonths={12} />;
export const TestCase1567 = () => (
  <div>
    <Calendar mode="range" numberOfMonths={2} defaultMonth="2022-09-01" showOutsideDays selected={{ from: "2022-09-25", to: "2022-10-01" }} fromMonth="2020-06-01" />
    <button type="button">I should be focusable</button>
  </div>
);
export const Weeknumber = () => <Calendar showWeekNumber />;
export const WeeknumberCustom = () => <Calendar showWeekNumber defaultMonth="2020-12-01" labels={{ labelWeekNumber: "W{}" }} formatters={{ formatWeekNumber: "W{}" }} />;
export const Caption = () => <Calendar mode="single" captionLayout="dropdown" />;
export function Controlled() {
  let month = $state("2022-07-01");
  return (
    <div>
      <Calendar month={month} onMonthChange={(to) => (month = to)} />
      <button type="button" disabled={month.startsWith("2022-06")} onClick={() => (month = "2022-06-10")}>Go to Today</button>
    </div>
  );
}
export function MonthChanged() {
  let month = $state("2023-01-01");
  return (
    <div>
      <Calendar mode="single" month={month} />
      <button type="button" onClick={() => (month = "2023-02-01")}>February</button>
    </div>
  );
}
export const Notes = () => (
  <Calendar mode="single" defaultMonth="2025-12-01" notes={{ Closed: "2025-12-25", $120: { dayOfWeek: [0, 6] }, $100: { dayOfWeek: [1, 2, 3, 4] } }} />
);
const PricedDay = ({ children, day, modifiers, ...props }: CalendarDayButtonProps) => (
  <CalendarDayButton day={day} modifiers={modifiers} {...props}>
    {children}
    {!modifiers.outside && <span>{modifiers.weekend ? "$120" : "$100"}</span>}
  </CalendarDayButton>
);
export const CustomDays = () => <Calendar mode="range" defaultMonth="2025-12-01" modifiers={{ weekend: { dayOfWeek: [0, 6] } }} dayButton={PricedDay} />;
const Chosen = $context.live<{ selected: string }>();
const DoubleClickDay = ({ day, modifiers, ...props }: CalendarDayButtonProps) => {
  const chosen = $use(Chosen);
  return <CalendarDayButton day={day} modifiers={modifiers} {...props} onClick={() => (chosen.selected = "")} onDblClick={() => (chosen.selected = day.date)} />;
};
export function CustomDayButton() {
  let selected = $state("");
  return (
    <div>
      <Chosen.Provider value={{ selected }}>
        <Calendar mode="single" selected={selected} onSelect={(date) => (selected = date ?? "")} dayButton={DoubleClickDay}>
          {selected || "Double click to select a date"}
        </Calendar>
      </Chosen.Provider>
    </div>
  );
}
export const DayLook = () => (
  <div>
    <Calendar mode="single" defaultMonth="2025-12-01" classNames={{ day_button: "text-primary" }} />
    <Calendar mode="single" defaultMonth="2025-12-01" classNames={{ day_button: "text-primary" }} notes={{ Closed: "2025-12-25" }} />
  </div>
);
const Picked = $context.live<{ range: { from?: string; to?: string } | null }>();
const ShiftDay = ({ day, modifiers, onClick, ...props }: CalendarDayButtonProps) => {
  const picked = $use(Picked);
  return (
    <CalendarDayButton
      day={day}
      modifiers={modifiers}
      {...props}
      onClick={(event) => {
        if (event.shiftKey || !picked.range?.from || picked.range.from === day.date) onClick?.(event);
      }}
    />
  );
};
export function RangeShiftKey() {
  let range = $state<{ from?: string; to?: string } | null>(null);
  return (
    <div>
      <Picked.Provider value={{ range }}>
        <Calendar mode="range" selected={range} onSelect={(next) => (range = next)} dayButton={ShiftDay} />
      </Picked.Provider>
    </div>
  );
}
export const CustomDropdown = () => <Calendar captionLayout="dropdown" mode="single" />;
const seasons = ["\u26c4\ufe0f", "\u{1f338}", "\u{1f33b}", "\u{1f342}"];
const seasonCaption = (month: string) => `${seasons[Math.floor((Number(month.slice(5, 7)) - 1) / 3)]} ${new Date(month).toLocaleString("en-US", { month: "long", timeZone: "UTC" })}`;
export const FormattedCaption = () => <Calendar fromYear={2020} toYear={2025} formatMonthCaption={seasonCaption} />;
const barCaption = (month: string) => `bar ${month.slice(0, 4)}`;
export const OwnMonthName = () => <Calendar month="2024-01-01" formatMonthCaption={barCaption} />;
const twoDigits = (date: string) => `d${date.slice(8)}`;
const letter = (date: string) => "SMTWTFS"[new Date(date).getUTCDay()]!;
const week = (number: number) => `W${number}`;
const monthNumber = (month: string) => `M${Number(month.slice(5, 7))}`;
const shortYear = (year: string) => `'${year.slice(2, 4)}`;
export const WrittenParts = () => (
  <Calendar mode="single" showWeekNumber captionLayout="dropdown" startMonth="2020-01-01" endMonth="2022-12-01" formatDay={twoDigits} formatWeekdayName={letter} formatWeekNumber={week} formatMonthDropdown={monthNumber} formatYearDropdown={shortYear} />
);
