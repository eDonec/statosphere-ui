import { Button } from "@statosphere/ui/button";
import { Calendar } from "@statosphere/ui/calendar";
import { Card, CardContent, CardFooter } from "@statosphere/ui/card";
import { addDays, today } from "@statosphere/ui/lib/dates";

const presets = [
  { label: "Today", value: 0 },
  { label: "Tomorrow", value: 1 },
  { label: "In 3 days", value: 3 },
  { label: "In a week", value: 7 },
  { label: "In 2 weeks", value: 14 },
];

export default function CalendarWithPresets() {
  let date = $state<string | null>("XXXX-02-12");
  let month = $state("today");

  return (
    <Card class="mx-auto w-fit max-w-[300px]" size="sm">
      <CardContent>
        <Calendar
          mode="single"
          selected={date}
          onSelect={(to) => (date = to)}
          month={month}
          onMonthChange={(to) => (month = to)}
          fixedWeeks
          class="p-0 [--cell-size:--spacing(9.5)]"
        />
      </CardContent>
      <CardFooter class="flex flex-wrap gap-2 border-t">
        {presets.map((preset) => (
          <Button
            variant="outline"
            size="sm"
            class="flex-1"
            onClick={() => {
              date = addDays(today(), preset.value);
              month = date;
            }}
          >
            {preset.label}
          </Button>
        ))}
      </CardFooter>
    </Card>
  );
}
