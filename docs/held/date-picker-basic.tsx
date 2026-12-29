import { Button } from "@statosphere/ui/button";
import { Calendar } from "@statosphere/ui/calendar";
import { Field, FieldLabel } from "@statosphere/ui/field";
import { formatDate } from "@statosphere/ui/lib/dates";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";

export default function DatePickerSimple() {
  let date = $state<string | null>(null);

  return (
    <Field class="mx-auto w-44">
      <FieldLabel for="date-picker-simple">Date</FieldLabel>
      <Popover>
        <PopoverTrigger render={<Button variant="outline" id="date-picker-simple" class="justify-start font-normal" />}>
          {date ? formatDate(date, "long") : "Pick a date"}
        </PopoverTrigger>
        <PopoverContent class="w-auto p-0" align="start">
          <Calendar mode="single" selected={date} onSelect={(to) => (date = to)} />
        </PopoverContent>
      </Popover>
    </Field>
  );
}
