import { Calendar } from "@statosphere/ui/calendar";
import { Field, FieldLabel } from "@statosphere/ui/field";
import { CalendarIcon } from "@statosphere/ui/icons/lucide";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@statosphere/ui/input-group";
import { formatDate, fromDate } from "@statosphere/ui/lib/dates";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";

const written = (date: string | null) => formatDate(date, { day: "2-digit", month: "long", year: "numeric" });

export default function DatePickerInput() {
  let open = $state(false);
  let date = $state<string | null>("2025-06-01");
  let month = $state("2025-06-01");
  let value = $state(written("2025-06-01"));

  return (
    <Field class="mx-auto w-48">
      <FieldLabel for="date-required">Subscription Date</FieldLabel>
      <InputGroup>
        <InputGroupInput
          id="date-required"
          value={value}
          placeholder="June 01, 2025"
          onInput={(event) => {
            value = event.currentTarget.value;
            const read = new Date(value);
            if (!Number.isNaN(read.getTime())) {
              date = fromDate(read);
              month = date;
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              open = true;
            }
          }}
        />
        <InputGroupAddon align="inline-end">
          <Popover open={open} onOpenChange={(to) => (open = to)}>
            <PopoverTrigger render={<InputGroupButton id="date-picker" variant="ghost" size="icon-xs" aria-label="Select date" />}>
              <CalendarIcon />
              <span class="sr-only">Select date</span>
            </PopoverTrigger>
            <PopoverContent class="w-auto overflow-hidden p-0" align="end" alignOffset={-8} sideOffset={10}>
              <Calendar
                mode="single"
                selected={date}
                month={month}
                onMonthChange={(to) => (month = to)}
                onSelect={(to) => {
                  date = to;
                  value = written(to);
                  open = false;
                }}
              />
            </PopoverContent>
          </Popover>
        </InputGroupAddon>
      </InputGroup>
    </Field>
  );
}
