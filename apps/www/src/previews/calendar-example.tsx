import { addDays, type DateRange, startOfMonth, today } from "@statosphere/ui/lib/dates";
import {
  Example,
  ExampleWrapper,
} from "./example";
import { Button } from "@statosphere/ui/button";
import { Calendar, CalendarDayButton, type CalendarDayButtonProps } from "@statosphere/ui/calendar";
import { Card, CardContent, CardFooter } from "@statosphere/ui/card";
import { Field, FieldGroup, FieldLabel } from "@statosphere/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@statosphere/ui/input-group";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@statosphere/ui/popover";
import { Icon } from "@statosphere/ui/icons";

const long = (date: string) => new Date(`${date}T00:00`).toLocaleDateString("en-US", { dateStyle: "long" });
const short = (date: string) => new Date(`${date}T00:00`).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });

export default function CalendarExample() {
  return (
    <ExampleWrapper>
      <CalendarSingle />
      <CalendarMultiple />
      <CalendarWeekNumbers />
      <CalendarBookedDates />
      <CalendarRange />
      <CalendarRangeMultipleMonths />
      <CalendarWithTime />
      <CalendarWithPresets />
      <CalendarCustomDays />
      <DatePickerSimple />
      <DataPickerWithDropdowns />
      <DatePickerWithRange />
      <CalendarInCard />
      <CalendarInPopover />
    </ExampleWrapper>
  );
}

function CalendarInCard() {
  return (
    <Example title="In Card">
      <Card class="mx-auto w-fit p-0">
        <CardContent class="p-0">
          <Calendar mode="single" />
        </CardContent>
      </Card>
    </Example>
  );
}

function CalendarInPopover() {
  return (
    <Example title="In Popover">
      <Popover>
        <PopoverTrigger
          render={<Button variant="outline" class="px-2.5 font-normal" />}
        >
          <Icon
            lucide="CalendarIcon"
            tabler="IconCalendar"
            hugeicons="CalendarIcon"
            phosphor="CalendarBlankIcon"
            remixicon="RiCalendarLine"
            data-icon="inline-start"
          />
          Open Calendar
        </PopoverTrigger>
        <PopoverContent class="w-auto p-0" align="start">
          <Calendar mode="single" />
        </PopoverContent>
      </Popover>
    </Example>
  );
}

function CalendarSingle() {
  return (
    <Example title="Single">
      <Card class="mx-auto w-fit p-0">
        <CardContent class="p-0">
          <Calendar
            mode="single"
            selected="XXXX-XX-12"
            captionLayout="dropdown"
          />
        </CardContent>
      </Card>
    </Example>
  );
}

function CalendarMultiple() {
  return (
    <Example title="Multiple">
      <Card class="mx-auto w-fit p-0">
        <CardContent class="p-0">
          <Calendar mode="multiple" />
        </CardContent>
      </Card>
    </Example>
  );
}

function CalendarRange() {

  return (
    <Example
      title="Range"
      containerClass="lg:col-span-full 2xl:col-span-full"
      class="p-12"
    >
      <Card class="mx-auto w-fit p-0">
        <CardContent class="p-0">
          <Calendar
            mode="range"
            defaultMonth="XXXX-01-12"
            selected={{ from: "XXXX-01-12", to: "XXXX-02-11" }}
            numberOfMonths={2}
            disabled={{ after: "XXXX-XX-XX" }}
          />
        </CardContent>
      </Card>
    </Example>
  );
}

function CalendarRangeMultipleMonths() {

  return (
    <Example
      title="Range Multiple Months"
      containerClass="lg:col-span-full 2xl:col-span-full"
      class="p-12"
    >
      <Card class="mx-auto w-fit p-0">
        <CardContent class="p-0">
          <Calendar
            mode="range"
            defaultMonth="XXXX-04-12"
            selected={{ from: "XXXX-04-12", to: "XXXX-06-11" }}
            numberOfMonths={3}
            locale="es"
            fixedWeeks
          />
        </CardContent>
      </Card>
    </Example>
  );
}

function CalendarBookedDates() {
  const booked = { from: "XXXX-02-12", to: "XXXX-02-26" };

  return (
    <Example title="Booked Dates">
      <Card class="mx-auto w-fit p-0">
        <CardContent class="p-0">
          <Calendar
            mode="single"
            defaultMonth="XXXX-02-03"
            selected="XXXX-02-03"
            disabled={booked}
            modifiers={{
              booked,
            }}
            modifiersClassNames={{
              booked: "[&>button]:line-through opacity-100",
            }}
          />
        </CardContent>
      </Card>
    </Example>
  );
}

function CalendarWithTime() {

  return (
    <Example title="With Time">
      <Card size="sm" class="mx-auto w-fit">
        <CardContent>
          <Calendar
            mode="single"
            selected="XXXX-XX-12"
            class="p-0"
          />
        </CardContent>
        <CardFooter class="border-t bg-card">
          <FieldGroup>
            <Field>
              <FieldLabel for="time-from">Start Time</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="time-from"
                  type="time"
                  step="1"
                  value="10:30:00"
                  class="appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                />
                <InputGroupAddon>
                  <Icon
                    lucide="Clock2Icon"
                    tabler="IconClockHour2"
                    hugeicons="Clock03Icon"
                    phosphor="ClockIcon"
                    remixicon="RiTimeLine"
                    class="text-muted-foreground"
                  />
                </InputGroupAddon>
              </InputGroup>
            </Field>
            <Field>
              <FieldLabel for="time-to">End Time</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="time-to"
                  type="time"
                  step="1"
                  value="12:30:00"
                  class="appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                />
                <InputGroupAddon>
                  <Icon
                    lucide="Clock2Icon"
                    tabler="IconClockHour2"
                    hugeicons="Clock03Icon"
                    phosphor="ClockIcon"
                    remixicon="RiTimeLine"
                    class="text-muted-foreground"
                  />
                </InputGroupAddon>
              </InputGroup>
            </Field>
          </FieldGroup>
        </CardFooter>
      </Card>
    </Example>
  );
}

const PricedDay = ({ children, day, modifiers, ...props }: CalendarDayButtonProps) => (
  <CalendarDayButton day={day} modifiers={modifiers} {...props}>
    {children}
    {!modifiers.outside && <span>{modifiers.weekend ? "$120" : "$100"}</span>}
  </CalendarDayButton>
);

function CalendarCustomDays() {
  return (
    <Example title="Custom Days">
      <Card class="mx-auto w-fit p-0">
        <CardContent class="p-0">
          <Calendar
            mode="range"
            defaultMonth="XXXX-12-08"
            selected={{ from: "XXXX-12-08", to: "XXXX-12-18" }}
            numberOfMonths={1}
            captionLayout="dropdown"
            class="[--cell-size:--spacing(10)] md:[--cell-size:--spacing(12)]"
            formatters={{ formatMonthDropdown: { month: "long" } }}
            modifiers={{ weekend: { dayOfWeek: [0, 6] } }}
            dayButton={PricedDay}
          />
        </CardContent>
      </Card>
    </Example>
  );
}

function CalendarWithPresets() {
  let date = $state("XXXX-02-12");
  let month = $state("XXXX-XX-01");

  return (
    <Example title="With Presets">
      <Card class="mx-auto w-fit max-w-[300px]" size="sm">
        <CardContent>
          <Calendar
            mode="single"
            selected={date}
            onSelect={(next) => (date = next ?? date)}
            month={month}
            onMonthChange={(next) => (month = next)}
            fixedWeeks
            class="p-0 [--cell-size:--spacing(9.5)]"
          />
        </CardContent>
        <CardFooter class="flex flex-wrap gap-2 border-t">
          {[
            { label: "Today", value: 0 },
            { label: "Tomorrow", value: 1 },
            { label: "In 3 days", value: 3 },
            { label: "In a week", value: 7 },
            { label: "In 2 weeks", value: 14 },
          ].map((preset) => (
            <Button
              variant="outline"
              size="sm"
              class="flex-1"
              onClick={() => {
                date = addDays(today(), preset.value);
                month = startOfMonth(date);
              }}
            >
              {preset.label}
            </Button>
          ))}
        </CardFooter>
      </Card>
    </Example>
  )
}

function DatePickerSimple() {
  let date = $state<string | null>(null);

  return (
    <Example title="Date Picker Simple">
      <Field class="mx-auto w-72">
        <FieldLabel for="date-picker-simple">Date</FieldLabel>
        <Popover>
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                id="date-picker-simple"
                class="justify-start px-2.5 font-normal"
              />
            }
          >
            <Icon
              lucide="CalendarIcon"
              tabler="IconCalendar"
              hugeicons="CalendarIcon"
              phosphor="CalendarBlankIcon"
              remixicon="RiCalendarLine"
              data-icon="inline-start"
            />
            {date ? long(date) : "Pick a date"}
          </PopoverTrigger>
          <PopoverContent class="w-auto p-0" align="start">
            <Calendar mode="single" selected={date} onSelect={(next) => (date = next)} />
          </PopoverContent>
        </Popover>
      </Field>
    </Example>
  );
}

function DatePickerWithRange() {
  let date = $state<DateRange | null>(null);

  $client(() => {
    const year = today().slice(0, 4);
    date = { from: `${year}-01-20`, to: `${year}-02-09` };
  });

  return (
    <Example title="Date Picker Range">
      <Field class="mx-auto w-72">
        <FieldLabel for="date-picker-range">Date Picker Range</FieldLabel>
        <Popover>
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                id="date-picker-range"
                class="justify-start px-2.5 font-normal"
              />
            }
          >
            <Icon
              lucide="CalendarIcon"
              tabler="IconCalendar"
              hugeicons="CalendarIcon"
              phosphor="CalendarBlankIcon"
              remixicon="RiCalendarLine"
              data-icon="inline-start"
            />
            {date?.from ? `${short(date.from)}${date.to ? ` - ${short(date.to)}` : ""}` : "Pick a date"}
          </PopoverTrigger>
          <PopoverContent class="w-auto p-0" align="start">
            <Calendar
              mode="range"
              defaultMonth="XXXX-01-20"
              selected={date}
              onSelect={(next) => (date = next)}
              numberOfMonths={2}
            />
          </PopoverContent>
        </Popover>
      </Field>
    </Example>
  );
}

function DataPickerWithDropdowns() {
  let date = $state<string | null>(null);

  return (
    <Example title="Date Picker with Dropdowns">
      <Field class="mx-auto w-72">
        <Popover>
          <FieldLabel for="date-picker-with-dropdowns-desktop">
            Date
          </FieldLabel>
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                id="date-picker-with-dropdowns-desktop"
                class="justify-start px-2.5 font-normal"
              />
            }
          >
            {date ? long(date) : "Pick a date"}
            <Icon
              lucide="ChevronDownIcon"
              tabler="IconChevronDown"
              hugeicons="ArrowDownIcon"
              phosphor="CaretDownIcon"
              remixicon="RiArrowDownSLine"
              data-icon="inline-start"
              class="ml-auto"
            />
          </PopoverTrigger>
          <PopoverContent class="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={date}
              onSelect={(next) => (date = next)}
              captionLayout="dropdown"
            />
            <div class="flex gap-2 border-t p-2">
              <Button
                variant="outline"
                size="sm"
                class="w-full"
                onClick={(event) => event.currentTarget.closest<HTMLElement>("[popover]")!.hidePopover()}
              >
                Done
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </Field>
    </Example>
  );
}

function CalendarWeekNumbers() {

  return (
    <Example title="Week Numbers" class="justify-center">
      <Card class="mx-auto w-fit p-0">
        <CardContent class="p-0">
          <Calendar
            mode="single"
            defaultMonth="XXXX-02-03"
            selected="XXXX-02-03"
            showWeekNumber
          />
        </CardContent>
      </Card>
    </Example>
  );
}
