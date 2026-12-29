import { CalendarIcon } from "@statosphere/ui/icons/lucide"
import {
  addDays,
  type DateRange,
  formatDate,
  today,
} from "@statosphere/ui/lib/dates"

import { Button } from "@statosphere/ui/button"
import { Calendar } from "@statosphere/ui/calendar"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@statosphere/ui/card"
import { Checkbox } from "@statosphere/ui/checkbox"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from "@statosphere/ui/combobox"
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@statosphere/ui/field"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@statosphere/ui/popover"
import { RadioGroup, RadioGroupItem } from "@statosphere/ui/radio-group"
import { Slider } from "@statosphere/ui/slider"

const FILE_TYPES = [
  {
    id: "images",
    label: "Images (JPEG, PNG, WEBP)",
    defaultChecked: true,
  },
  {
    id: "video",
    label: "Video (MP4, MOV)",
    defaultChecked: false,
  },
  {
    id: "documents",
    label: "Documents (PDF)",
    defaultChecked: false,
  },
  {
    id: "audio",
    label: "Audio (MP3, WAV)",
    defaultChecked: false,
  },
]

const DATE_OPTIONS = [
  { value: "any", label: "Any time" },
  { value: "24h", label: "Past 24 hours" },
  { value: "week", label: "Past week" },
  { value: "month", label: "Past month" },
]

const TAGS = [
  "architecture",
  "brutalism",
  "ceramics",
  "design-week",
  "editorial",
  "exterior",
  "film",
  "food",
  "furniture",
  "interior",
  "kyoto",
  "minimalism",
  "print",
  "sustainability",
  "summer-issue",
  "video",
] as const

const short = (date: string) =>
  formatDate(date, { month: "short", day: "2-digit", year: "numeric" })

function CustomRange() {
  let dateRange = $state<DateRange | null>(null)
  const shown = $derived(
    dateRange?.from
      ? [dateRange.from, dateRange.to]
          .flatMap((date) => (date ? short(date) : []))
          .join(" – ")
      : "Pick a date range"
  )

  $client(() => {
    const from = `${today().slice(0, 8)}01`
    dateRange = { from, to: addDays(from, 21) }
  })

  return (
    <Field>
      <FieldLabel for="custom-range">Custom Range</FieldLabel>
      <Popover>
        <PopoverTrigger
          render={
            <Button
              variant="outline"
              id="custom-range"
              class="w-full"
            />
          }
        >
          <CalendarIcon data-icon="inline-start" />
          <span>{shown}</span>
        </PopoverTrigger>
        <PopoverContent class="w-auto p-0" align="end">
          <Calendar
            mode="range"
            defaultMonth="today"
            selected={dateRange}
            onSelect={(to) => (dateRange = to)}
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>
    </Field>
  )
}

export function FilterLibrary() {
  return (
    <Card>
      <CardHeader class="border-b">
        <CardTitle>Filter Library</CardTitle>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <FieldSet>
            <FieldLegend>File Type</FieldLegend>
            <Field>
              {FILE_TYPES.map((type) => (
                <Field key={type.id} orientation="horizontal">
                  <Checkbox id={type.id} defaultChecked={type.defaultChecked} />
                  <FieldLabel for={type.id}>{type.label}</FieldLabel>
                </Field>
              ))}
            </Field>
          </FieldSet>
          <FieldSet>
            <FieldLegend>Date Uploaded</FieldLegend>
            <RadioGroup defaultValue="any">
              {DATE_OPTIONS.map((option) => (
                <Field key={option.value} orientation="horizontal">
                  <RadioGroupItem
                    value={option.value}
                    id={`date-${option.value}`}
                  />
                  <FieldLabel for={`date-${option.value}`}>
                    {option.label}
                  </FieldLabel>
                </Field>
              ))}
            </RadioGroup>
          </FieldSet>
          <CustomRange />
          <FieldSet>
            <FieldLegend>File Size</FieldLegend>
            <div class="flex flex-col gap-3">
              <div class="flex items-center justify-between text-xs font-medium tracking-wider text-muted-foreground uppercase">
                <span>0 MB</span>
                <span>500+ MB</span>
              </div>
              <Slider defaultValue={[0, 60]} max={100} step={1} />
              <div class="flex items-center justify-between text-xs font-medium">
                <span>Min: 0 MB</span>
                <span>Max: 300 MB</span>
              </div>
            </div>
          </FieldSet>
          <FieldSet>
            <FieldLegend>Tags</FieldLegend>
            <Field>
              <Combobox
                multiple
                autoHighlight
                items={TAGS}
                defaultValue={["architecture", "brutalism"]}
              >
                <ComboboxChips>
                  <ComboboxValue children={(values) => (<>
                        {values.map((value: string) => (
                          <ComboboxChip key={value}>{value}</ComboboxChip>
                        ))}
                        <ComboboxChipsInput placeholder="Filter by tag..." />
                      </>)} />
                </ComboboxChips>
                <ComboboxContent>
                  <ComboboxEmpty>No tags found.</ComboboxEmpty>
                  <ComboboxList children={(item) => (
                      <ComboboxItem key={item} value={item}>
                        {item}
                      </ComboboxItem>)} />
                </ComboboxContent>
              </Combobox>
            </Field>
          </FieldSet>
        </FieldGroup>
      </CardContent>
      <CardFooter class="flex flex-col gap-2 border-t">
        <Button class="w-full">Apply Filters</Button>
        <Button variant="ghost" class="w-full">
          Reset
        </Button>
      </CardFooter>
    </Card>
  )
}
