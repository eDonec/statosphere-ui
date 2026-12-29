import { Button } from "@statosphere/ui/button";
import { Calendar } from "@statosphere/ui/calendar";
import { Field, FieldGroup, FieldLabel } from "@statosphere/ui/field";
import { ChevronDownIcon } from "@statosphere/ui/icons/lucide";
import { Input } from "@statosphere/ui/input";
import { formatDate } from "@statosphere/ui/lib/dates";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";

export default function DatePickerTime() {
  let open = $state(false);
  let date = $state<string | null>(null);
  let month = $state("today");

  return (
    <FieldGroup class="mx-auto max-w-xs flex-row">
      <Field>
        <FieldLabel for="date-picker-optional">Date</FieldLabel>
        <Popover
          open={open}
          onOpenChange={(to) => {
            open = to;
            if (to) month = date ?? "today";
          }}
        >
          <PopoverTrigger render={<Button variant="outline" id="date-picker-optional" class="w-32 justify-between font-normal" />}>
            {date ? formatDate(date, "long") : "Select date"}
            <ChevronDownIcon data-icon="inline-end" />
          </PopoverTrigger>
          <PopoverContent class="w-auto overflow-hidden p-0" align="start">
            <Calendar
              mode="single"
              selected={date}
              month={month}
              onMonthChange={(to) => (month = to)}
              captionLayout="dropdown"
              onSelect={(to) => {
                date = to;
                open = false;
              }}
            />
          </PopoverContent>
        </Popover>
      </Field>
      <Field class="w-32">
        <FieldLabel for="time-picker-optional">Time</FieldLabel>
        <Input
          type="time"
          id="time-picker-optional"
          step="1"
          value="10:30:00"
          class="appearance-none bg-background [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
        />
      </Field>
    </FieldGroup>
  );
}
