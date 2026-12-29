import { Button } from "@statosphere/ui/button";
import { Calendar } from "@statosphere/ui/calendar";
import { Field, FieldLabel } from "@statosphere/ui/field";
import { CalendarIcon } from "@statosphere/ui/icons/lucide";
import { type DateRange, formatDate, today } from "@statosphere/ui/lib/dates";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";

const short = (date: string) => formatDate(date, { month: "short", day: "2-digit", year: "numeric" });

export default function DatePickerWithRange() {
  let range = $state<DateRange | null>(null);
  const shown = $derived(range?.from ? [range.from, range.to].flatMap((date) => (date ? short(date) : [])).join(" - ") : "Pick a date");

  $client(() => {
    const year = today().slice(0, 4);
    range = { from: `${year}-01-20`, to: `${year}-02-09` };
  });

  return (
    <Field class="mx-auto w-60">
      <FieldLabel for="date-picker-range">Date Picker Range</FieldLabel>
      <Popover>
        <PopoverTrigger render={<Button variant="outline" id="date-picker-range" class="justify-start px-2.5 font-normal" />}>
          <CalendarIcon data-icon="inline-start" />
          <span>{shown}</span>
        </PopoverTrigger>
        <PopoverContent class="w-auto p-0" align="start">
          <Calendar mode="range" defaultMonth="XXXX-01-20" selected={range} onSelect={(to) => (range = to)} numberOfMonths={2} />
        </PopoverContent>
      </Popover>
    </Field>
  );
}
