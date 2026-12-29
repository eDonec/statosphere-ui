import { Button } from "@statosphere/ui/button";
import { Calendar } from "@statosphere/ui/calendar";
import { Field, FieldLabel } from "@statosphere/ui/field";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";

export default function DatePickerSimple() {
  let open = $state(false);
  let date = $state<string | null>(null);
  let month = $state("today");

  return (
    <Field class="mx-auto w-44">
      <FieldLabel for="date">Date of birth</FieldLabel>
      <Popover
        open={open}
        onOpenChange={(to) => {
          open = to;
          if (to) month = date ?? "today";
        }}
      >
        <PopoverTrigger render={<Button variant="outline" id="date" class="justify-start font-normal" />}>
          {date ? new Date(`${date}T00:00`).toLocaleDateString() : "Select date"}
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
  );
}
