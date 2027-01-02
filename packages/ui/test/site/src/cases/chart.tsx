import { Area, AreaChart, Bar, BarChart, CartesianGrid, Defs, XAxis } from "@statosphere/ui/charts";
import { type ChartConfig, ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent } from "@statosphere/ui/chart";

const rows = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 73, mobile: 190 },
];

const config = {
  desktop: { label: "Desktop", color: "rgb(255, 0, 0)" },
  mobile: { label: "Mobile", color: "rgb(0, 0, 255)" },
} satisfies ChartConfig;

export const Grouped = () => (
  <div>
    <button type="button">Before</button>
    <ChartContainer config={config} class="h-[200px] w-[410px]">
      <BarChart data={rows} data-testid="chart">
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} tickFormatter={(value) => value.slice(0, 3)} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
        <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
      </BarChart>
    </ChartContainer>
    <button type="button">After</button>
  </div>
);

export const Named = () => (
  <ChartContainer config={config} class="h-[200px] w-[410px]">
    <BarChart data={rows} aria-label="Visitors">
      <ChartTooltip content={<ChartTooltipContent />} />
      <Bar dataKey="desktop" fill="var(--color-desktop)" />
    </BarChart>
  </ChartContainer>
);

export const Stacked = () => (
  <ChartContainer config={config} class="h-[200px] w-[410px]">
    <BarChart data={rows}>
      <Bar dataKey="desktop" stackId="a" fill="var(--color-desktop)" radius={[0, 0, 4, 4]} />
      <Bar dataKey="mobile" stackId="a" fill="var(--color-mobile)" radius={[4, 4, 0, 0]} />
    </BarChart>
  </ChartContainer>
);

export const WithoutTooltip = () => (
  <ChartContainer config={config} class="h-[200px] w-[410px]">
    <BarChart data={rows}>
      <XAxis dataKey="month" />
      <Bar dataKey="desktop" fill="var(--color-desktop)" />
    </BarChart>
  </ChartContainer>
);

const days = Array.from({ length: 60 }, (_, at) => ({ day: `Day ${at + 1}`, desktop: 100 + ((at * 37) % 200), mobile: 50 + ((at * 53) % 150) }));

export function Changing() {
  let count = $state(60);
  const shown = $derived(days.slice(-count));
  return (
    <div>
      <button type="button" onClick={() => (count = 5)}>
        Five
      </button>
      <ChartContainer config={config} class="h-[200px] w-[410px]">
        <AreaChart data={shown}>
          <Defs>
            <linearGradient id="changing" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stop-color="var(--color-desktop)" />
            </linearGradient>
          </Defs>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="day" minTickGap={32} />
          <ChartTooltip content={<ChartTooltipContent labelFormatter={(value) => `On ${value}`} />} />
          <Area dataKey="mobile" type="natural" fill="url(#changing)" stroke="var(--color-mobile)" stackId="a" />
          <Area dataKey="desktop" type="natural" fill="url(#changing)" stroke="var(--color-desktop)" stackId="a" />
        </AreaChart>
      </ChartContainer>
    </div>
  );
}
