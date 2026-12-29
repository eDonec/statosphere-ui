import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@statosphere/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@statosphere/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@statosphere/ui/toggle-group"

export function ChartAreaInteractive() {
  let timeRange = $state("90d")

  $effect(() => {
    if (matchMedia("(max-width: 767px)").matches) {
      timeRange = "7d"
    }
  })

  return (
    <Card class="@container/card">
      <CardHeader>
        <CardTitle>Total Visitors</CardTitle>
        <CardDescription>
          <span class="hidden @[540px]/card:block">
            Total for the last 3 months
          </span>
          <span class="@[540px]/card:hidden">Last 3 months</span>
        </CardDescription>
        <CardAction>
          <ToggleGroup
            multiple={false}
            value={timeRange ? [timeRange] : []}
            onValueChange={(value) => {
              timeRange = value[0] ?? "90d"
            }}
            variant="outline"
            class="hidden *:data-[slot=toggle-group-item]:px-4! @[767px]/card:flex"
          >
            <ToggleGroupItem value="90d">Last 3 months</ToggleGroupItem>
            <ToggleGroupItem value="30d">Last 30 days</ToggleGroupItem>
            <ToggleGroupItem value="7d">Last 7 days</ToggleGroupItem>
          </ToggleGroup>
          <Select
            value={timeRange}
            onValueChange={(value) => {
              if (value !== null) {
                timeRange = value
              }
            }}
          >
            <SelectTrigger
              class="flex w-40 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate @[767px]/card:hidden"
              size="sm"
              aria-label="Select a value"
            >
              <SelectValue placeholder="Last 3 months" />
            </SelectTrigger>
            <SelectContent class="rounded-xl">
              <SelectItem value="90d" class="rounded-lg">
                Last 3 months
              </SelectItem>
              <SelectItem value="30d" class="rounded-lg">
                Last 30 days
              </SelectItem>
              <SelectItem value="7d" class="rounded-lg">
                Last 7 days
              </SelectItem>
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent class="px-2 pt-4 sm:px-6 sm:pt-6">
        <div data-later="chart" class="aspect-auto h-[250px] w-full" />
      </CardContent>
    </Card>
  )
}
