import { Calendar } from "@statosphere/ui/calendar";
import { addDays, type DateRange, formatDate } from "@statosphere/ui/lib/dates";
import { startOfWeek } from "@statosphere/ui/lib/calendar";
import { parseDate } from "@statosphere/ui/lib/natural-date";
import { record } from "../record";

export function SingleControlled() {
  let selected = $state<string | null>(null);
  return <Calendar mode="single" selected={selected} onSelect={(to) => (selected = to)} />;
}
export function ControlledSelection() {
  let selected = $state<DateRange | null>(null);
  return (
    <Calendar
      mode="range"
      min={1}
      selected={selected}
      onSelect={(range, date) => {
        if (selected?.from && selected.to) {
          record("reset range");
          selected = { from: date };
        } else selected = range;
      }}
    />
  );
}
export function RangeReset() {
  let range = $state<DateRange | null>({ from: "2020-06-15", to: "2020-06-19" });
  return (
    <div>
      <Calendar mode="range" defaultMonth="2020-06-15" selected={range} onSelect={(to) => (range = to)} />
      <button type="button" onClick={() => (range = null)}>Reset</button>
    </div>
  );
}
export function Input() {
  let month = $state("today");
  let date = $state("");
  let text = $state("");
  const footer = $derived(`Selected: ${date}`);
  return (
    <div>
      <label for="date">Date:</label>
      <input
        id="date"
        type="text"
        value={text}
        placeholder="MM/dd/yyyy"
        onInput={(event) => {
          text = event.currentTarget.value;
          date = /^\d\d\/\d\d\/\d{4}$/.test(text) ? parseDate(text, "2021-11-25") : "";
          if (date) month = date;
        }}
      />
      <Calendar
        mode="single"
        month={month}
        onMonthChange={(to) => (month = to)}
        selected={date}
        onSelect={(to) => {
          date = to ?? "";
          text = to ? formatDate(to, { month: "2-digit", day: "2-digit", year: "numeric" }) : "";
          if (to) month = to;
        }}
      >
        {footer}
      </Calendar>
    </div>
  );
}
export function CustomSingle() {
  let date = $state("");
  const footer = $derived(date ? `You selected ${date}` : "");
  return (
    <Calendar modifiers={{ selected: date }} onDayClick={(day, { selected }) => (date = selected ? "" : day)}>
      {footer}
    </Calendar>
  );
}
export function CustomMultiple() {
  let dates = $state<string[]>([]);
  const footer = $derived(dates.length > 0 ? `You selected ${dates.length} days.` : "Please pick one or more days.");
  return (
    <Calendar modifiers={{ selected: dates }} onDayClick={(day, { selected }) => (dates = selected ? dates.filter((date) => date !== day) : [...dates, day])}>
      <span>{footer}</span>
      <button type="button" hidden={dates.length === 0} onClick={() => (dates = [])}>Reset</button>
    </Calendar>
  );
}
export function CustomWeek() {
  let from = $state("");
  let to = $state("");
  return (
    <Calendar
      showWeekNumber
      showOutsideDays
      modifiers={{ selected: { from, to }, range_start: from, range_end: to, range_middle: { after: from, before: to } }}
      onDayClick={(day, { selected }) => {
        from = selected ? "" : startOfWeek(day, {});
        to = selected ? "" : addDays(startOfWeek(day, {}), 6);
      }}
    />
  );
}
export const ModifiersCustom = () => (
  <Calendar
    defaultMonth="2024-06-01"
    modifiers={{ booked: ["2024-06-08", "2024-06-09", "2024-06-10", { from: "2024-06-15", to: "2024-06-20" }] }}
    modifiersClassNames={{ booked: "booked" }}
    onDayClick={(date, { booked }) => record("booked", date, booked)}
  />
);
export function ModifiersToday() {
  let footer = $state("Try clicking the today’s date.");
  return (
    <Calendar data-testid="test" onDayClick={(_, { today }) => (footer = today ? "You clicked the today’s date." : "This is not the today’s date.")}>
      {footer}
    </Calendar>
  );
}
export const KeptSingle = () => <Calendar mode="single" defaultMonth="2023-10-01" selected="2023-10-01" onSelect={(to) => record("select", to)} />;
export const KeptMultiple = () => <Calendar mode="multiple" defaultMonth="2023-10-01" selected={["2023-10-01", "2023-10-02"]} onSelect={(to) => record("select", to)} />;
export const KeptRange = () => <Calendar mode="range" defaultMonth="2023-10-01" selected={{ from: "2023-10-01", to: "2023-10-05" }} onSelect={(to) => record("select", to)} />;
