import { Label, Pie, PieChart, type PieSectorShapeProps, Sector } from "@statosphere/ui/charts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@statosphere/ui/card"
import {
  ChartContainer,
  ChartStyle,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@statosphere/ui/chart"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@statosphere/ui/select"

const desktopData = [
  { month: "january", desktop: 186, fill: "var(--color-january)" },
  { month: "february", desktop: 305, fill: "var(--color-february)" },
  { month: "march", desktop: 237, fill: "var(--color-march)" },
  { month: "april", desktop: 173, fill: "var(--color-april)" },
  { month: "may", desktop: 209, fill: "var(--color-may)" },
]

const chartConfig = {
  visitors: {
    label: "Visitors",
  },
  desktop: {
    label: "Desktop",
  },
  mobile: {
    label: "Mobile",
  },
  january: {
    label: "January",
    color: "var(--chart-1)",
  },
  february: {
    label: "February",
    color: "var(--chart-2)",
  },
  march: {
    label: "March",
    color: "var(--chart-3)",
  },
  april: {
    label: "April",
    color: "var(--chart-4)",
  },
  may: {
    label: "May",
    color: "var(--chart-5)",
  },
} satisfies ChartConfig

const months = desktopData.map((item) => item.month)

export default function ChartPieInteractive() {
  const id = "pie-interactive"
  let activeMonth = $state("january")
  const activeIndex = $derived(
    desktopData.findIndex((item) => item.month === activeMonth)
  )

  return (
    <Card data-chart={id} class="flex flex-col">
      <ChartStyle id={id} config={chartConfig} />
      <CardHeader class="flex-row items-start space-y-0 pb-0">
        <div class="grid gap-1">
          <CardTitle>Pie Chart - Interactive</CardTitle>
          <CardDescription>January - June 2024</CardDescription>
        </div>
        <Select
          value={activeMonth}
          onValueChange={(value) => (activeMonth = value ?? "january")}
          items={months.map((key) => ({
            value: key,
            label: chartConfig[key as keyof typeof chartConfig].label,
          }))}
        >
          <SelectTrigger
            class="ml-auto h-7 w-[130px] rounded-lg pl-2.5"
            aria-label="Select a value"
          >
            <SelectValue placeholder="Select month" />
          </SelectTrigger>
          <SelectContent align="end" class="rounded-xl">
            {months.map((key) => (
              <SelectItem
                key={key}
                value={key}
                class="rounded-lg [&_span]:flex"
              >
                <div class="flex items-center gap-2 text-xs">
                  <span
                    class="flex h-3 w-3 shrink-0 rounded-xs"
                    style={{ "background-color": `var(--color-${key})` }}
                  />
                  {chartConfig[key as keyof typeof chartConfig].label}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent class="flex flex-1 justify-center pb-0">
        <ChartContainer
          id={id}
          config={chartConfig}
          class="mx-auto aspect-square w-full max-w-[300px]"
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={desktopData}
              dataKey="desktop"
              nameKey="month"
              innerRadius={60}
              strokeWidth={5}
              activeIndex={activeIndex}
              shape={({
                isActive,
                outerRadius = 0,
                ...props
              }: PieSectorShapeProps) =>
                isActive ? (
                  <g>
                    <Sector {...props} outerRadius={outerRadius + 10} />
                    <Sector
                      {...props}
                      outerRadius={outerRadius + 25}
                      innerRadius={outerRadius + 12}
                    />
                  </g>
                ) : (
                  <Sector {...props} outerRadius={outerRadius} />
                )
              }
            >
              <Label>
                <text text-anchor="middle" dominant-baseline="middle">
                  <tspan x={0} y={0} class="fill-foreground text-3xl font-bold">
                    {desktopData[activeIndex]!.desktop.toLocaleString()}
                  </tspan>
                  <tspan x={0} y={24} class="fill-muted-foreground">
                    Visitors
                  </tspan>
                </text>
              </Label>
            </Pie>
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
