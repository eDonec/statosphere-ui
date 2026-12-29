import { Button } from "@statosphere/ui/button";
import { Calendar } from "@statosphere/ui/calendar";
import { ChevronDownIcon } from "@statosphere/ui/icons/lucide";
import { formatDate } from "@statosphere/ui/lib/dates";
import { Popover, PopoverContent, PopoverTrigger } from "@statosphere/ui/popover";

export default function DatePickerDemo() {
  let date = $state<string | null>(null);

  return (
    <div class="contents">
      <Popover>
        <PopoverTrigger
          render={<Button variant="outline" data-empty={date ? "false" : "true"} class="w-[212px] justify-between text-start font-normal data-[empty=true]:text-muted-foreground" />}
        >
          <span>{date ? formatDate(date, "long") : "Pick a date"}</span>
          <ChevronDownIcon data-icon="inline-end" />
        </PopoverTrigger>
        <PopoverContent class="w-auto p-0" align="start">
          <Calendar mode="single" selected={date} onSelect={(to) => (date = to)} />
        </PopoverContent>
      </Popover>
    </div>
  );
}
