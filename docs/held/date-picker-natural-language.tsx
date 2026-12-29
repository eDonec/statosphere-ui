import { Calendar } from "@statosphere/ui/calendar";
import { Field, FieldLabel } from "@statosphere/ui/field";
import { CalendarIcon } from "@statosphere/ui/icons/lucide";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@statosphere/ui/input-group";
import { formatDate, today } from "@statosphere/ui/lib/dates";
import { parseDate } from "@statosphere/ui/lib/natural-date";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";

const written = (date: string | null) => formatDate(date, { day: "2-digit", month: "long", year: "numeric" });

export default function DatePickerNaturalLanguage() {
  let open = $state(false);
  let value = $state("In 2 days");
  let date = $state<string | null>(null);
  let month = $state("today");

  $client(() => {
    date = parseDate(value, today()) || null;
  });

  return (
    <Field class="mx-auto max-w-xs">
      <FieldLabel for="date-optional">Schedule Date</FieldLabel>
      <InputGroup>
        <InputGroupInput
          id="date-optional"
          value={value}
          placeholder="Tomorrow or next week"
          onInput={(event) => {
            value = event.currentTarget.value;
            date = parseDate(value, today()) || date;
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              open = true;
              month = date ?? "today";
            }
          }}
        />
        <InputGroupAddon align="inline-end">
          <Popover
            open={open}
            onOpenChange={(to) => {
              open = to;
              if (to) month = date ?? "today";
            }}
          >
            <PopoverTrigger render={<InputGroupButton id="date-picker" variant="ghost" size="icon-xs" aria-label="Select date" />}>
              <CalendarIcon />
              <span class="sr-only">Select date</span>
            </PopoverTrigger>
            <PopoverContent class="w-auto overflow-hidden p-0" align="end" sideOffset={8}>
              <Calendar
                mode="single"
                selected={date}
                captionLayout="dropdown"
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
      <div class="px-1 text-sm text-muted-foreground">
        Your post will be published on <span class="font-medium">{written(date)}</span>.
      </div>
    </Field>
  );
}
