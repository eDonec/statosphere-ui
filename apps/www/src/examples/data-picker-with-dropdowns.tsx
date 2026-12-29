import { Button } from "@statosphere/ui/button";
import { Calendar } from "@statosphere/ui/calendar";
import { Field, FieldLabel } from "@statosphere/ui/field";
import { ChevronDownIcon } from "@statosphere/ui/icons/lucide";
import { formatDate } from "@statosphere/ui/lib/dates";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@statosphere/ui/popover";

export default function DataPickerWithDropdowns() {
  let date = $state<string | null>(null);

  return (
    <Field class="mx-auto w-72">
      <FieldLabel for="date-picker-with-dropdowns-desktop">Date</FieldLabel>
      <Popover id="date-picker-with-dropdowns">
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              id="date-picker-with-dropdowns-desktop"
              class="justify-start px-2.5 font-normal"
            />
          }
        >
          <ChevronDownIcon class="ms-auto" />
          <span>{date ? formatDate(date, "long") : "Pick a date"}</span>
        </PopoverTrigger>
        <PopoverContent class="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={date}
            onSelect={(to) => (date = to)}
            captionLayout="dropdown"
          />
          <div class="flex gap-2 border-t p-2">
            <Button
              variant="outline"
              size="sm"
              class="w-full"
              popovertarget="date-picker-with-dropdowns"
              popovertargetaction="hide"
            >
              Done
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </Field>
  );
}
